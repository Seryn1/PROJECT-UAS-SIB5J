from pathlib import Path
import xml.etree.ElementTree as ET
expected=[
{'endinvalid','endbusy','endBind','endInvalid','endOK'},
{'endcancel2','endcancel7','enddecline','endreschedule','endreject','endOK'},
{'endreschedule','endearly','endOK'}]
for i,ends in enumerate(expected,1):
 f=Path(__file__).with_name(f'0{i}.bpmn')
 root=ET.parse(f)
 ids=[n.get('id') for n in root.iter() if n.get('id')]
 assert len(ids)==len(set(ids))
 proc=root.find('{*}process')
 nodes={n.get('id'):n for n in proc if not n.tag.endswith('sequenceFlow')}
 flows=proc.findall('{*}sequenceFlow')
 assert {n.get('bpmnElement') for n in root.findall('.//{*}BPMNShape')}==set(nodes)
 assert {n.get('bpmnElement') for n in root.findall('.//{*}BPMNEdge')}=={n.get('id') for n in flows}
 adj={k:[] for k in nodes}
 for edge in flows:
  a,b=edge.get('sourceRef'),edge.get('targetRef')
  for key,kind in [(a,'outgoing'),(b,'incoming')]:
   assert edge.get('id') in [n.text for n in nodes[key].findall('{*}'+kind)]
  adj[a].append((edge.get('name'),b))
 seen=set()
 def visit(k):
  assert k not in seen
  seen.add(k)
  if nodes[k].tag.endswith('endEvent'):
   assert not adj[k]
   return {k}
  if nodes[k].tag.endswith('exclusiveGateway'):
   names={name for name,_ in adj[k]}
   assert '' not in names and len(names)==len(adj[k])>=2
  else:assert len(adj[k])==1
  return set().union(*(visit(b) for _,b in adj[k]))
 assert visit('start')==ends and seen==set(nodes)
 print(f.name,len(nodes),len(flows),len(ends),'OK')
