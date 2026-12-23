import numpy as np, itur, os, json, subprocess
from numpy import load
d=os.path.dirname(itur.__file__)+'/data/1511/'
f=lambda n:[v for v in load(d+n).values()][0]
lat,lon,t=f('v2_lat.npz'),f('v2_lon.npz'),f('v2_topo.npz')
print(lat.shape,lon.shape,t.shape,lat[:3,0],lat[-1,0],lon[0,:3],lon[0,-1])
la=lat[:,0]; lo=lon[0,:]
i=np.where((la>32)&(la<44))[0]; j=np.where((lo>122.5)&(lo<133))[0]
s=t[i[0]:i[-1]+1,j[0]:j[-1]+1]; print(s.shape,s.min(),s.max())
np.savez('tools/sub.npz',la=la[i],lo=lo[j],t=s)
