"""Offline model inference; no paid API, no writes to production trajectories."""
import argparse,json,pathlib,time,re,os,sys
import torch
from PIL import Image
from transformers import AutoProcessor, AutoModelForVision2Seq
ROOT=pathlib.Path(__file__).resolve().parent
def validate(v):
 if not isinstance(v,dict) or type(v.get('visible')) is not bool:return None
 out={'visible':v['visible']}
 for k in ('facadeColor','facadeMaterial','shopfrontRatio','balconies','floors','signage','awning'):
  x=v.get(k)
  if k=='facadeColor':ok=isinstance(x,str) and bool(re.fullmatch(r'#[0-9a-fA-F]{6}',x))
  elif k=='facadeMaterial':ok=x in ('brick','concrete','plaster','glass','stone','metal')
  elif k=='shopfrontRatio':ok=type(x) in (float,int) and 0<=x<=1
  elif k=='floors':ok=type(x) is int and 1<=x<=60
  elif k in ('balconies','awning'):ok=type(x) is bool
  else:ok=isinstance(x,str) and 0<len(x)<=70
  out[k]=x if ok and out['visible'] else None
 return out
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--model',choices=['smol','qwen'],default='smol');a=ap.parse_args()
 model_id={'smol':'HuggingFaceTB/SmolVLM-500M-Instruct','qwen':'Qwen/Qwen2.5-VL-3B-Instruct'}[a.model]
 torch.set_num_threads(min(4,os.cpu_count() or 2))
 device='cuda' if torch.cuda.is_available() else 'cpu'
 if a.model=='qwen' and device!='cuda':raise SystemExit('Qwen: GPU recommended; use Colab GPU runtime')
 start=time.monotonic()
 processor=AutoProcessor.from_pretrained(model_id)
 model=AutoModelForVision2Seq.from_pretrained(model_id,torch_dtype=torch.float16 if device=='cuda' else torch.float32).to(device).eval()
 load=round(time.monotonic()-start,2)
 data=json.loads((ROOT/'casos.json').read_text());out={'model':model_id,'device':device,'modelLoadSeconds':load,'cases':[]}
 for c in data['cases']:
  image=Image.open(ROOT.parent/'revision-fotografica'/'2_2'/c['photo']['file']).convert('RGB')
  image.thumbnail((768,768))
  messages=[{'role':'user','content':[{'type':'image'},{'type':'text','text':data['prompt']}]}]
  prompt=processor.apply_chat_template(messages,add_generation_prompt=True)
  t=time.monotonic()
  inputs=processor(text=prompt,images=[image],return_tensors='pt').to(device)
  with torch.inference_mode():ids=model.generate(**inputs,max_new_tokens=220,do_sample=False)
  raw=processor.batch_decode(ids[:,inputs['input_ids'].shape[1]:],skip_special_tokens=True)[0]
  try:
   match=re.search(r'\{[\s\S]*\}',raw);v=validate(json.loads(match.group())) if match else None
  except (ValueError,TypeError):v=None
  row={'n':c['n'],'seconds':round(time.monotonic()-t,2),'raw':raw,'parsed':v,'status':'parsed' if v is not None else 'invalid'}
  out['cases'].append(row);print(json.dumps(row,ensure_ascii=False),flush=True)
  # Save checkpoint after every example. Only this benchmark file is replaced.
  dest=ROOT/('resultado-'+a.model+'.json');tmp=dest.with_suffix('.tmp');tmp.write_text(json.dumps(out,ensure_ascii=False,indent=2));tmp.replace(dest)
if __name__=='__main__':main()
