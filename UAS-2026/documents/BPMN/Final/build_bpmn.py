from pathlib import Path
from xml.etree import ElementTree as E
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit
D=Path(__file__).parent
C=Canvas(str(D/'TutorTemu.pdf'),pagesize=(760,1100))
ns=dict(bpmn='http://www.omg.org/spec/BPMN/20100524/MODEL',bpmndi='http://www.omg.org/spec/BPMN/20100524/DI',dc='http://www.omg.org/spec/DD/20100524/DC',di='http://www.omg.org/spec/DD/20100524/DI')
for k,v in ns.items():E.register_namespace(k,v)
def tag(t):
 k,n=t.split(':') if ':' in t else ('bpmn',t)
 return '{'+ns[k]+'}'+n
def add(p,t,**a):return E.SubElement(p,tag(t),{k:str(v) for k,v in a.items()})
ink='#153652'; teal='#006F68'
def label(x,y,t,s=11,color=ink):
 C.setFillColor(HexColor(color));C.setFont('Helvetica-Bold',s);C.drawCentredString(x,1100-y-4,t)
def page(i,title,subtitle):
 global root,p,plane,N,F,num
 num=i;N={};F=[]
 root=E.Element(tag('definitions'),id='Definitions'+str(i),targetNamespace='urn:tutortemu')
 p=add(root,'process',id='Process'+str(i),name=title,isExecutable='false')
 plane=add(add(root,'bpmndi:BPMNDiagram',id='Diagram'),'bpmndi:BPMNPlane',id='Plane',bpmnElement=p.get('id'))
 label(380,28,'TUTORTEMU     /     BPMN 2.0                                      0%d   /   03'%i,11,teal)
 label(380,61,title,23);label(380,90,subtitle,11)
def node(id,r,t='',x=0):
 a=380+244*x;b=137+r*81
 k='startEvent' if id=='start' else 'endEvent' if id.startswith('end') else 'exclusiveGateway' if not t else 'task'
 w,h=(40,40) if not t else (30,30) if k.endswith('Event') else (184,54)
 n=add(p,k,id=id,name=t);N[id]=(a,b,w/2,h/2,n)
 shape=add(plane,'bpmndi:BPMNShape',id=id+'_di',bpmnElement=id,**({'isMarkerVisible':'true'} if not t else {}))
 add(shape,'dc:Bounds',x=a-w/2,y=b-h/2,width=w,height=h)
 C.setStrokeColor(HexColor(teal));C.setLineWidth(1.4);C.setFillColor(HexColor('#EDF8F6'))
 y=1100-b
 if not t:
  path=C.beginPath();path.moveTo(a,y+20)
  for u,v in [(20,0),(0,-20),(-20,0),(0,20)]:path.lineTo(a+u,y+v)
  C.drawPath(path,fill=1);label(a,b,'X',13)
 elif w==30:
  C.setLineWidth(3 if id!='start' else 1);C.circle(a,y,15,fill=1)
  label(a,b+30 if id!='start' else b,t,10)
 else:
  C.roundRect(a-92,y-27,184,54,9,fill=1)
  lines=simpleSplit(t,'Helvetica-Bold',11,173);assert len(lines)<=3,t
  for j,l in enumerate(lines):label(a,b+14*(j-(len(lines)-1)/2),l)
def spine(*items):
 for r,item in enumerate(items):
  id,t,*l=item
  node(id,r,t)
  if r:F.append((items[r-1][0],id,l[0] if l else ''))
def side(src,r,x,l,id,t,end):
 node(id,r,t,x);node('end'+id,r+1,end,x)
 F.extend([(src,id,l),(id,'end'+id,'')])
def finish(note):
 for j,(s,d,l) in enumerate(F):
  a,b,w,h,n=N[s];x,y,u,v,m=N[d];id='Flow'+str(j)
  add(n,'outgoing').text=id;add(m,'incoming').text=id
  add(p,'sequenceFlow',id=id,sourceRef=s,targetRef=d,name=l)
  edge=add(plane,'bpmndi:BPMNEdge',id=id+'_di',bpmnElement=id)
  dx=(x>a)-(x<a);dy=(y>b)-(y<b);assert abs(dx)+abs(dy)==1
  A,B=a+w*dx,b+h*dy;X,Y=x-u*dx,y-v*dy
  for q,z in [(A,B),(X,Y)]:add(edge,'di:waypoint',x=q,y=z)
  C.setLineWidth(1.2);C.setStrokeColor(HexColor(ink));C.line(A,1100-B,X,1100-Y)
  for f in [-4,4]:C.line(X,1100-Y,X-7*dx+f*dy,1100-Y+7*dy+f*dx)
  if l:label((A+X)/2+dy*55,(B+Y)/2-abs(dx)*12,l,10,teal)
 for *_,n in N.values():n[:]=sorted(n,key=lambda el:el.tag)
 label(380,1063,note,11,teal);C.showPage()
 E.indent(root);E.ElementTree(root).write(D/('0%d.bpmn'%num),encoding='utf-8',xml_declaration=True)
page(1,'Pengajuan sesi belajar','Siswa sudah masuk. Tutor telah mengaktifkan profil dan menyediakan jadwal.')
spine(('start','Mulai'),('choose','Siswa memilih tutor, mata pelajaran dan slot lalu mengajukan sesi'),('check','Sistem memeriksa slot, tutor dan mata pelajaran'),('valid',''),('link','Sistem memeriksa tautan wali','Valid'),('linked',''),('lock','Sistem memeriksa ulang pemesanan aktif dalam transaksi','Tertaut'),('free',''),('save','Sistem menyimpan tarif dan PENDING / WAITING serta memberi tahu wali','Tersedia'),('endOK','Lanjut ke proses 02'))
side('valid',3,-1,'Tidak valid','invalid','Sistem menolak pengajuan dan meminta pilihan lain','Pilih ulang di 01')
node('invite',5,'Siswa membuat kode dan wali memasukkannya dalam 24 jam',1)
F.append(('linked','invite','Belum'))
node('verify',6,'Sistem memeriksa kode sekali pakai dan tautan siswa',1);node('code',7,'',1)
F.extend([('invite','verify',''),('verify','code','')])
node('bind',8,'Sistem menautkan wali dengan siswa',1);node('endBind',9,'Ajukan ulang di 01',1)
F.extend([('code','bind','Valid'),('bind','endBind','')])
side('free',7,-1,'Terisi','busy','Sistem menolak pemesanan ganda','Pilih ulang di 01')
# route invalid code down after a separate decision via right margin
node('endInvalid',7,'Cek kode',1.41);F.append(('code','endInvalid','Gagal'))
finish('Kode gagal? Periksa kode atau buat kode baru bila kedaluwarsa. Penautan tidak otomatis membuat pesanan.')
page(2,'Persetujuan wali dan keputusan tutor','Setiap percabangan mengikuti tindakan sah pertama yang tersimpan untuk pesanan tersebut.')
spine(('start','01'),('wait','Wali meninjau permintaan atau siswa membatalkan'),('who',''),('decision','Wali memilih keputusan','Wali'),('choice',''),('approve','Sistem menyimpan PENDING / APPROVED','Setuju'),('review','Tutor meninjau pesanan atau siswa membatalkan'),('action',''),('accept','Sistem menyimpan ACCEPTED dan mempertahankan slot','Tutor menerima'),('endOK','Lanjut ke proses 03'))
for r,s in [(2,'who'),(7,'action')]:side(s,r,-1,'Siswa batal','cancel'+str(r),'Sistem menyimpan CANCELLED dan melepas slot','Dibatalkan siswa')
side('choice',4,-1,'Tolak','decline','Sistem menyimpan CANCELLED / DECLINED dan melepas slot','Ditolak wali')
side('choice',4,1,'Jadwal ulang','reschedule','Sistem menyimpan CANCELLED / DECLINED, melepas slot dan meminta jadwal baru','Ajukan ulang di 01')
side('action',7,1,'Tutor menolak','reject','Sistem menyimpan REJECTED dan melepas slot','Ditolak tutor')
finish('Siswa hanya dapat membatalkan saat PENDING. Wali tidak dapat mengubah keputusan saat PENDING / APPROVED.')
page(3,'Koordinasi dan penyelesaian sesi','Pesanan berstatus ACCEPTED / APPROVED. Koordinasi WhatsApp berlangsung di luar aplikasi.')
spine(('start','02'),('contact','Siswa, wali dan tutor dapat berkoordinasi melalui WhatsApp'),('request','Wali meminta jadwal baru atau tutor mengajukan penyelesaian'),('actor',''),('time','Sistem memeriksa waktu akhir slot','Tutor'),('timeCheck',''),('done','Sistem menyimpan COMPLETED','Sudah berakhir'),('endOK','Sesi selesai'))
side('actor',3,1,'Jadwal ulang','reschedule','Sistem menyimpan CANCELLED / DECLINED, melepas slot dan meminta jadwal baru','Ajukan ulang di 01')
side('timeCheck',5,-1,'Belum','early','Sistem menolak penyelesaian dan mempertahankan ACCEPTED','Coba lagi di 03')
finish('Setiap aksi memerlukan sesi, peran, kepemilikan dan status yang sesuai. Aksi tidak sah tidak mengubah data.')
C.save()
