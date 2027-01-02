# The wolf ("thug", the opponents): which part each point belongs to, his joints, and how the skin follows them. Used by zoey/tools/rig.py and angel-kitten/model/tools/damage.py
# He has no skirt and no wings: the joints that swing Zoey's skirt gently move the bottom of his hoodie, the wing joints move nothing. His colours come finished from look.py, so c is the finished colour
import numpy as np
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def cloth(p,c):   # the hoodie: dark, and never warmer than it is blue, which fur, stitches and patches are
    x,y,z=p.T;r,g,b=c.T.astype(float)/255;lum=.3*r+.59*g+.11*b
    felt=(y<.335)&(y>.2)&(z<.255)&(np.abs(x)>.09)&(lum<.24)   # a bit of collar that wolf.js coloured like the inside of his mouth
    return (lum<.34)&((b>r-.014)|felt)&(y>-.36)&(y<np.interp(z,[-.16,-.06,.05,.15,.22,.28,.33],[.50,.45,.41,.36,.34,.30,.18]))&(np.abs(x)<.45)
def parts(p,c):
    x,y,z=p.T;ax=np.abs(x);dark=cloth(p,c)
    head=(y>.19)&~dark&(ax<.37)&((z>.13)|(y>.28))&~((ax>.30)&(y<.33))
    arm=~head&(y>-.48)&(y<.28)&(ax>np.interp(y,[-.47,-.38,-.28,-.15,-.05,.05,.12,.18,.24],[.345,.325,.314,.318,.30,.285,.31,.34,.35]))&~(dark&(y>-.03))
    tail=~arm&(y<-.31)&(y>-.74)&(z<np.interp(y,[-.60,-.43,-.36,-.31],[-.14,-.165,-.20,-.24]))
    leg=~arm&~tail&~dark&(y<-.33);boot=leg&(y<-.63);no=np.zeros(len(p),bool)
    return dict(head=head,tail=tail,arm=arm,leg=leg,boot=boot,skirt=no,wing=no.copy(),torso=~(head|tail|arm|leg))
TAIL=np.array([[0,-.36,-.23],[-.005,-.44,-.33],[-.035,-.50,-.42],[-.10,-.52,-.50]]);TIP=np.array([-.20,-.50,-.585])
CUT=-9   # his arms hang free of the hoodie up to the armpit, so nothing has to be cut
JOINTS=dict(Hips=(0,-.30,.02),Spine02=(0,-.17,.02),Spine01=(0,-.05,.02),Spine=(0,.07,.01),neck=(0,.24,.0),Head=(0,.33,.0))
SIDE=dict(Shoulder=(.20,.17,.02),Arm=(.335,.13,.025),ForeArm=(.425,-.065,.045),Hand=(.492,-.275,.14),UpLeg=(.175,-.38,.04),Leg=(.20,-.545,.04),Foot=(.225,-.70,.01),Wing=(.12,.05,-.2),WingTip=(.30,.1,-.2),Ear=(.235,.75,.10),Skirt=(.30,-.10,.02))
FRONT,BACK=(0,-.10,.28),(0,-.10,-.23)
def weigh(u,B,put,chain,at):
    x,y,z=u.T;ax=np.abs(x);body=dict(zip(('Hips','Spine02','Spine01','Spine'),(lambda s:(1-s[0],s[0]-s[1],s[1]-s[2],s[2]))([ss(a-.06,a+.06,y) for a in(-.235,-.11,.01)])))
    hood=ss(.18,.34,y)*B['torso'];up=ss(.33,.42,y)   # the hood goes along with the neck, its rim a little with the head
    put(B['torso']&(y>.18),neck=hood*.62*(1-.5*up),Head=hood*(.16+.34*up))
    hem=B['torso']*ss(-.08,-.22,y)*ss(-.335,-.26,y);rr=np.hypot(x,z-.02)+1e-6;f,b,l,r=[np.maximum(0,v/rr)**2*hem*s for v,s in((z-.02,.40),(.02-z,.22),(x,.22),(-x,.22))]
    put(B['torso'],SkirtFront=f,SkirtBack=b,SkirtLeft=l,SkirtRight=r);left=(1-hem*0-f-b-l-r)*(1-np.where(B['torso'],hood*(.62*(1-.5*up)+.16+.34*up),0))
    for s,d in(('Left',1),('Right',-1)):
        me=x*d>0;o='Right' if d>0 else 'Left'
        e=ss(.755,.84,y)*ss(.13,.20,ax);hd=np.maximum(ss(.27,.36,y),ss(.22,.42,z)*ss(.235,.285,y));put(B['head']&me,Head=(1-e)*hd,neck=(1-e)*(1-hd),**{s+'Ear':e})
        v=at[s+'Hand']-at[s+'Arm'];ln=np.linalg.norm(v);t=(u-at[s+'Arm'])@(v/ln);el=(at[s+'ForeArm']-at[s+'Arm'])@(v/ln)
        a=ss(.25,.40,ax+.35*np.clip(.05-y,-.1,.12));k=B['arm']&me;a=np.where(B['arm'],np.maximum(a,ss(.02,.14,t)),a*ss(-.06,.06,y)*(1-ss(.24,.31,y)))   # the same share on the sleeve and the arm under it, so the torn edge stays where it is
        chain(k,[s+'Arm',s+'ForeArm',s+'Hand'],t,[el,ln],.065,a);put(k,Spine=(1-a)*ss(-.05,.07,y),Spine01=(1-a)*(1-ss(-.05,.07,y)))
        k=B['torso']&me;put(k,**{s+'Arm':a*left},**{n:w*(1-a)*left for n,w in body.items()})
        k=B['leg']&me;dn=ss(-.345,-.47,y);a,b=ss(-.49,-.60,y),ss(-.645,-.72,y);sd=.5+.5*np.clip(x*d/.06,-1,1);put(k,Hips=1-dn)
        for n,w in((s,sd),(o,1-sd)):put(k,**{n+'UpLeg':dn*w*(1-a),n+'Leg':dn*w*(a-b),n+'Foot':dn*w*b})
