from pathlib import Path
from xml.etree import ElementTree as E
import json
D=Path(__file__).parent
meta=[]
ns={'b':'http://www.omg.org/spec/BPMN/20100524/MODEL','d':'http://www.omg.org/spec/BPMN/20100524/DI','c':'http://www.omg.org/spec/DD/20100524/DC','i':'http://www.omg.org/spec/DD/20100524/DI','bioc':'http://bpmn.io/schema/bpmn/biocolor/1.0'}
for k,v in ns.items():E.register_namespace(k,v)
def q(s):
 k,t=s.split(':') if ':' in s else ('b',s)
 return '{'+ns[k]+'}'+t
def add(p,t,**kw):return E.SubElement(p,q(t),{k:str(v) for k,v in kw.items()})
def shape(id,x,y,w,h,color,**args):
 a=add(plane,'d:BPMNShape',id=id+'_di',bpmnElement=id,**args)
 a.set(q('bioc:stroke'),'#17455d');a.set(q('bioc:fill'),color)
 add(a,'c:Bounds',x=x,y=y,width=w,height=h)
 return a
def point(x,y):return 145+x*172,120+y*150
def model(title,sub,note,lanes,width,data,paths):
 global plane
 code='%02d'%len(meta);meta.append([code,title,sub,note])
 root=E.Element(q('definitions'),id='Defs'+code,targetNamespace='urn:tutortemu:'+code)
 coll=add(root,'collaboration',id='Collab')
 add(coll,'participant',id='Pool',name='TutorTemu',processRef='Process'+code)
 proc=add(root,'process',id='Process'+code,name=title,isExecutable='false')
 ls=add(proc,'laneSet',id='Roles')
 plane=add(add(root,'d:BPMNDiagram',id='Diagram'),'d:BPMNPlane',id='Plane',bpmnElement='Collab')
 W=width*172+120
 shape('Pool',20,30,W,150*sum(h for _,h in lanes),'#ffffff',isHorizontal='true')
 rows=[]
 for j,(name,h) in enumerate(lanes):
  id='Lane'+str(j);lane=add(ls,'lane',id=id,name=name)
  shape(id,50,30+150*len(rows),W-30,h*150,['#f2f8fb','#ffffff'][j%2],isHorizontal='true')
  rows.extend([lane]*h)
 nodes={};links={}
 for line in data.strip().splitlines():
  id,x,y,k,*words=line.split();x,y=point(float(x),float(y))
  typ={'s':'startEvent','e':'endEvent','u':'userTask','a':'serviceTask','m':'manualTask','x':'exclusiveGateway'}[k]
  n=add(proc,typ,id=id,name=' '.join(words))
  add(rows[int((y-30)//150)],'flowNodeRef').text=id
  w,h=(36,36) if k in 'se' else (48,48) if k=='x' else (124,78)
  a=shape(id,x-w/2,y-h/2,w,h,dict(s='#cff4e7',e='#e2ebf5',a='#d5f3ef',u='#e4edff',m='#eee6ff',x='#fff0c2')[k],**({'isMarkerVisible':'true'} if k=='x' else {}))
  if k in 'se':add(add(a,'d:BPMNLabel'),'c:Bounds',x=x-43+(67 if id in ("Next","End") and (code,id) in [("05","Next"),("03","End"),("00","End")] else 0),y=y+(0 if (code,id) in [("05","Next"),("03","End"),("00","End")] else 24),width=86,height=32)
  nodes[id]=(n,x,y,w/2,h/2);links[id]=[]
 for path in paths:
  prev=None
  for token in path.split():
   dst,_,label=token.partition(':')
   if prev:
    id='F'+str(len(proc));a,x,y,w,h=nodes[prev];b,X,Y,U,V=nodes[dst]
    assert (x==X) != (y==Y),(prev,dst)
    dx=(X>x)-(X<x);dy=(Y>y)-(Y<y)
    l=label.replace('_',' ')
    add(proc,'sequenceFlow',id=id,name=l,sourceRef=prev,targetRef=dst)
    add(a,'outgoing').text=id;add(b,'incoming').text=id;links[prev].append((dst,l))
    edge=add(plane,'d:BPMNEdge',id=id+'_di',bpmnElement=id)
    edge.set(q('bioc:stroke'),'#315569')
    x+=dx*w;y+=dy*h;X-=dx*U;Y-=dy*V
    for A,B in [(x,y),(X,Y)]:add(edge,'i:waypoint',x=A,y=B)
    if l:add(add(edge,'d:BPMNLabel'),'c:Bounds',x=(x+X)/2-40+dy*43,y=(y+Y)/2-(22 if dx else 8),width=80,height=15)
   prev=dst
 if code=='04':
  add(root,'dataStore',id='BookingDB',name='Pemesanan')
  root.insert(2,root[-1]);del root[-1]
  add(proc,'dataStoreReference',id='Bookings',name='Pemesanan',dataStoreRef='BookingDB')
  x,y=point(8,2)
  shape('Bookings',x-25,y-25,50,50,'#def5ef')
  edge=add(plane,'d:BPMNEdge',id='Write_di',bpmnElement='Write')
  for yy in [y-111,y-25]:add(edge,'i:waypoint',x=x,y=yy)
 seen=set()
 def walk(id,stack):
  assert id not in stack
  seen.add(id);n=nodes[id][0];edges=links[id]
  if n.tag==q('endEvent'):assert not edges;return 1
  if n.tag==q('exclusiveGateway'):assert len(edges)>1 and all(l for _,l in edges)
  else:assert len(edges)==1
  return sum(walk(d,stack+[id]) for d,_ in edges)
 for n,*_ in nodes.values():n[:]=sorted(n,key=lambda e:e.tag)
 if code=='04':add(add(nodes['Save'][0],'dataOutputAssociation',id='Write'),'targetRef').text='Bookings'
 print(code,len(nodes),walk('Start',[]));assert seen==nodes.keys()
 E.indent(root);E.ElementTree(root).write(D/(code+'.bpmn'),encoding='utf-8',xml_declaration=True)
S='Sistem';W='Wali';T='Tutor';A='Siswa'
model('Dari pencarian hingga sesi selesai','Peta proses utama untuk satu pengajuan yang berhasil. Cabang penolakan dan percobaan ulang ada di diagram detail.','Prasyarat  ·  Akses akun 01, profil dan jadwal 02, tautan wali 03. Pengelolaan akun oleh admin berjalan terpisah di 08.',[(A,1),(S,1),(W,1),(T,1)],8,"""
Start 0 0 s Butuh tutor
Pick 1 0 u Cari tutor dan ajukan sesi (04)
Book 1 1 a Periksa slot dan simpan pengajuan
Notify 2 1 a Beri tahu wali
Approve 2 2 u Tinjau sesi (05)
Forward 3 2 u Setujui sesi
Enable 3 1 a Izinkan tutor memutuskan
Accept 4 3 u Terima sesi (06)
Meet 4 1 a Tampilkan sesi untuk ditinjau
Teach 5 3 m Laksanakan sesi belajar
Finish 6 3 u Tandai selesai (07)
Save 6 1 a Periksa waktu dan simpan COMPLETED
End 7 1 e Sesi selesai
""",['Start Pick Book Notify Approve Forward Enable Meet Accept Teach Finish Save End'])
model('Registrasi dan login','Akun baru memperoleh sesi setelah pendaftaran berhasil. Admin masuk melalui portal khusus.','Akun baru  ·  Siswa, tutor atau wali. Sistem membuat profil awal untuk siswa dan tutor. Logout mengakhiri sesi.',[('Pengguna',1),(S,2)],7,"""
Start 0 0 s Akses aplikasi
Choose 1 0 u Pilih akses dan isi data login bila sudah terdaftar
Mode 2 0 x
Register 3 0 u Isi identitas, peran dan sandi
Check 3 1 a Periksa data dan keunikan email
Valid 4 1 x
Create 5 1 a Simpan akun dan mulai sesi
End 6 1 e Dasbor sesuai peran
Bad 4 2 e Daftar gagal
Login 2 1 a Terima kredensial login
Auth 2 2 a Cek sandi, peran dan akun aktif
OK 1 2 x
Denied 0 2 e Akses ditolak
Session 1 1 a Mulai sesi
In 0 1 e Dasbor terbuka
""",['Start Choose Mode Register:Daftar Check Valid Create:Valid End','Valid Bad:Gagal','Mode Login:Masuk Auth OK Session:Cocok In','OK Denied:Gagal'])
model('Profil dan jadwal tutor','Tutor menyiapkan layanan, kemudian menambahkan satu slot yang dapat dicari siswa.','Aturan  ·  Tarif positif, durasi 15–240 menit. Slot harus dimulai pada masa depan, berakhir setelah mulai dan bebas bentrok.',[(T,1),(S,2)],7,"""
Start 0 0 s Tutor masuk
Profile 1 0 u Isi profil, tarif dan pelajaran
Check 1 1 a Validasi profil dan pelajaran
Valid 2 1 x
Bad 2 2 e Perbaiki profil
Store 3 1 a Simpan profil dan pelajaran
Slot 3 0 u Pilih pelajaran, waktu dan mode
Submit 4 0 u Ajukan slot
CheckSlot 4 1 a Cek pelajaran, waktu dan bentrok
Free 5 1 x
Busy 5 2 e Perbaiki slot
Save 6 1 a Simpan jadwal
End 6 2 e Slot tercatat
""",['Start Profile Check Valid Store:Valid Slot Submit CheckSlot Free Save:Valid End','Valid Bad:Gagal','Free Busy:Gagal'])
model('Penautan akun wali','Siswa dan wali masuk dengan akun masing-masing. Kode hanya dapat dipakai sekali dan berlaku 24 jam.','Jika kode gagal  ·  Periksa kode terbaru atau minta kode baru. Penautan yang berhasil belum membuat pesanan.',[(A,1),(S,1),(W,1)],7,"""
Start 0 0 s Belum tertaut
Ask 1 0 u Minta kode undangan
Issue 1 1 a Terbitkan kode terbaru
Share 2 1 a Tampilkan kode
Send 2 0 u Salin kode
Enter 3 0 m Bagikan kode terbaru
Redeem 3 2 u Masukkan kode
Submit 4 2 u Kirim kode
Check 4 1 a Cek kode, masa berlaku dan tautan
Valid 5 1 x
Fail 5 2 e Tautan gagal
Save 6 1 a Tautkan akun dan hapus kode
End 6 0 e Siap mengajukan
""",['Start Ask Issue Share Send Enter Redeem Submit Check Valid Save:Valid End','Valid Fail:Gagal'])
model('Pencarian dan pengajuan sesi','Siswa mencari berdasarkan nama, pelajaran atau area. Setiap pengajuan memerlukan wali tertaut.','Transaksi  ·  PENDING dan ACCEPTED menahan slot. Tarif disalin saat pengajuan agar perubahan tarif tidak mengubah riwayat.',[(A,1),(S,2)],10,"""
Start 0 0 s Siswa masuk
Search 1 0 u Cari tutor dan buka profil
Pick 2 0 u Pilih pelajaran dan slot
Check 2 1 a Cek tutor, profil, waktu dan pelajaran
Valid 3 1 x
Invalid 3 2 e Pilih ulang
Link 4 1 a Periksa tautan wali
Linked 5 1 x
Invite 5 2 e Tautkan di 03
Lock 6 1 a Cek pesanan aktif dalam transaksi
Free 7 1 x
Busy 7 2 e Slot terisi
Save 8 1 a Simpan pesanan, tarif dan notifikasi
End 9 1 e Lanjut ke 05
""",['Start Search Pick Check Valid Link:Valid Linked Lock:Ada Free Save:Bebas End','Valid Invalid:Gagal','Linked Invite:Belum','Free Busy:Terisi'])
model('Keputusan wali','PENDING / WAITING. Percabangan mengikuti tindakan sah pertama yang diterima sistem.','Penolakan dan jadwal ulang  ·  Keduanya melepas slot dan memberi tahu siswa. Hanya jadwal ulang yang mengaktifkan reschedule_requested.',[(A,1),(S,2),(W,2)],7,"""
Start 0 1 s Menunggu wali
Action 1 1 x
Cancel 1 0 u Buka pesanan tertunda
Drop 2 0 u Kirim pembatalan
Stop 2 1 a Simpan CANCELLED
Exit 3 1 e Siswa batal
Review 1 3 u Tinjau dan pilih tindakan
Choice 3 3 x
Decline 3 2 a Batalkan dan catat DECLINED
No 2 2 e Wali menolak
Change 3 4 u Minta jadwal baru
New 5 2 a Batalkan dan tandai jadwal ulang
Restart 6 2 e Ulangi 04
Allow 4 3 u Setujui sesi
Confirm 5 4 u Kirim permintaan
Record 4 2 a Simpan PENDING / APPROVED
Next 4 1 e Lanjut ke 06
""",['Start Action Cancel:Siswa Drop Stop Exit','Action Review:Wali Choice Decline:Tolak No','Choice Change:Ubah Confirm New Restart','Choice Allow:Setuju Record Next'])
model('Keputusan tutor','PENDING / APPROVED. Siswa masih dapat membatalkan selama tutor belum menerima atau menolak.','Kontrol akses  ·  Hanya tutor pemilik pesanan yang dapat memutuskan. Setelah ACCEPTED, kontak tersedia bagi pihak terkait.',[(A,1),(S,2),(T,1)],6,"""
Start 0 1 s Wali setuju
Action 1 1 x
Cancel 1 0 u Buka pesanan tertunda
Drop 2 0 u Kirim pembatalan
Save 2 1 a Simpan CANCELLED dan lepas slot
Exit 3 1 e Siswa batal
Review 1 3 u Tinjau permintaan
Decide 2 3 u Pilih tindakan
Choice 3 3 x
Reject 3 2 a Simpan REJECTED dan lepas slot
No 2 2 e Tutor menolak
Yes 4 3 u Terima sesi
Keep 4 1 a Simpan ACCEPTED dan tahan slot
End 5 1 e Lanjut ke 07
""",['Start Action Cancel:Siswa Drop Save Exit','Action Review:Tutor Decide Choice Reject:Tolak No','Choice Yes:Terima Keep End'])
model('Jadwal ulang dan penyelesaian','ACCEPTED / APPROVED. Siswa, wali dan tutor dapat berkoordinasi melalui WhatsApp di luar aplikasi.','Waktu akhir  ·  Tutor dapat menyelesaikan sesi mulai saat ends_at. Jika terlalu awal, status tetap ACCEPTED dan tutor dapat mencoba lagi.',[(W,1),(S,2),(T,1)],7,"""
Start 0 1 s Sesi diterima
Action 1 1 x
Change 1 0 u Pilih jadwal ulang
Notify 2 0 u Kirim permintaan
Cancel 2 1 a Simpan CANCELLED / DECLINED dan lepas slot
Flag 3 1 a Tandai jadwal ulang dan beri tahu siswa
Restart 4 1 e Ulangi 04
Finish 1 3 u Buka sesi yang diterima
Send 2 3 u Tandai sesi selesai
Time 2 2 a Periksa waktu akhir slot
Ended 4 2 x
Early 4 3 e Terlalu awal
Save 5 2 a Simpan COMPLETED
End 6 2 e Sesi selesai
""",['Start Action Change:Wali Notify Cancel Flag Restart','Action Finish:Tutor Send Time Ended Save:Berakhir End','Ended Early:Belum'])
model('Pengelolaan akun oleh admin','Admin memantau akun dan aktivitas pemesanan. Perubahan status hanya berlaku untuk akun non-admin.','Dampak  ·  Akun nonaktif ditolak pada pemeriksaan sesi berikutnya. Untuk tutor, status profil ikut berubah.',[('Admin',1),(S,2)],7,"""
Start 0 0 s Admin masuk
View 1 0 u Tinjau akun dan pesanan
Pick 2 0 u Pilih akun dan status aktif
Check 2 1 a Periksa peran dan akun tujuan
Valid 3 1 x
Fail 3 2 e Aksi ditolak
Save 4 1 a Ubah status akun
Role 5 1 x
Update 5 2 a Samakan status profil tutor
Done 6 2 e Profil diperbarui
End 6 1 e Akun diperbarui
""",['Start View Pick Check Valid Save:Sah Role Update:Tutor Done','Valid Fail:Gagal','Role End:Lainnya'])
(D/'meta.json').write_text(json.dumps(meta),encoding='utf8')
