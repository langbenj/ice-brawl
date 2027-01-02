# Which part of Zoey each point belongs to. Feet at y -.95, top of the head about .95, facing +z. c is Meshy's colour there (0 to 255)
import numpy as np
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def parts(p,c):
    x,y,z=p.T;ax=np.abs(x);r,g,b=c.T.astype(float)/255;lum=.3*r+.59*g+.11*b
    orange=(r>g*1.35)&(g>b*1.25)&(r>.3);dark=(lum<.34)&(r>=b*.95);coat=orange|dark;pale=(lum>.6)&(b>r*.94)
    wing=(z<.02-.27*ax)&(ax>np.interp(y,[.22,.25,.35,.45],[.09,.13,.195,.34]))&(y>-.045)&(y<.62)
    head=(y>np.where(z<.05,.235,.25))&~wing
    tail=(z<-.115+np.clip(-.3-y,0,.1))&(y<-.27)&(ax<np.where(y<-.45,.26,.14))&(coat|(z<-.42))
    arm=~head&~wing&~tail&(ax>.235)&(y<.24)&((coat&((y>-.075-(ax-.3)*1.2)|(ax>np.where(y>-.2,.325,.36)))&(y>-.3))|(pale&(ax>.36)&(z>.2)&(y>-.17-(ax-.4)*.95)))
    boot=(y<-.585)&~tail;leg=~tail&~arm&~head&~wing&((coat&(y<-.13))|(y<-.49)|boot)
    skirt=~(head|wing|tail|arm|leg)&(y<-.06);torso=~(head|wing|tail|arm|leg|skirt)
    return dict(head=head,wing=wing,tail=tail,arm=arm,leg=leg,boot=boot,skirt=skirt,torso=torso)
TAIL=np.array([[0,-.33,-.12],[.01,-.47,-.24],[.05,-.56,-.37],[.09,-.57,-.50]])
