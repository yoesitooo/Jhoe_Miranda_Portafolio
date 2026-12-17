"""Offline solid envelope. Run in the private NumPy/SciPy/scikit-image environment."""
import sys
import numpy as np
from scipy import ndimage as nd
from skimage.measure import marching_cubes

data = np.load(sys.argv[1])
step = .006
offset = np.array([-.85,-1.15,-.65])
volume = np.zeros((290,335,310),bool)
n = len(data['skull']) - 19*36
tri = data['tri']
while tri.max() >= n:
    count = len(tri)//4
    tri = np.stack([tri[i*count:(i+1)*count,0] for i in range(3)],axis=1)

# Rasterize the two envelopes separately along depth, then fuse at the hairline.
def add(points, faces):
    pts = (points-offset)/step
    near = np.full(volume.shape[:2],np.inf)
    far = -near
    for t in faces:
        corners = pts[t]
        a,b,c = corners
        u,v = b-a,c-a
        det = u[0]*v[1]-v[0]*u[1]
        if abs(det)<1e-9: continue
        l,m = np.ceil(corners.min(0)[:2]).astype(int)
        r,s = np.floor(corners.max(0)[:2]).astype(int)
        if l>r or m>s: continue
        x,y = np.mgrid[l:r+1,m:s+1]
        h = ((x-a[0])*v[1]-(y-a[1])*v[0])/det
        k = ((y-a[1])*u[0]-(x-a[0])*u[1])/det
        valid = (h>=0)&(k>=0)&(h+k<=1)
        z = (a[2]+h*u[2]+k*v[2])[valid]
        idx = x[valid],y[valid]
        near[idx] = np.minimum(near[idx],z)
        far[idx] = np.maximum(far[idx],z)
    for x,y in zip(*np.where(near<far)):
        volume[x,y,int(near[x,y]):int(far[x,y])+1] = True

add(data['skull'],np.vstack([tri,data['cap']]))
add(data['hair'],data['htri'])
field = nd.binary_fill_holes(nd.binary_closing(volume,iterations=3))
field = nd.gaussian_filter(field.astype('f'),1.45)
vertices,faces,*_ = marching_cubes(field,.5,step_size=2)
np.savez(sys.argv[2],points=vertices*step+offset,faces=faces)
