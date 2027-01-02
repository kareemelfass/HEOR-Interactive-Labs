"""Independent reference using exact rational arithmetic and SciPy; compares JS outputs."""
import subprocess,json
from fractions import Fraction as F
import numpy as np
from scipy.stats import beta
from scipy.optimize import brentq
from pathlib import Path
cwd=Path(__file__).parent
js="""const M=require('./math.js');const f=M.makeMatrix([[70,25,5],[10,70,20]],1);console.log(JSON.stringify({trace:M.trace(f.mle,[100,0,0],20),unc:M.estimateRow([20,0,0]),miss:M.estimateRow([65,20,5],10),hiv:M.estimateRow([1251,350,116,17]).mle,crc:M.compatibleCounts(600,[.0283,.0417,.9300],4),wilson:M.wilson(0,20)}));"""
j=json.loads(subprocess.check_output(['node','-e',js],cwd=cwd,text=True))
P=np.array([[F(7,10),F(1,4),F(1,20)],[F(1,10),F(7,10),F(1,5)],[0,0,1]], dtype=object);x0=np.array([F(100),F(0),F(0)],dtype=object)
for t in range(21):
    exact=x0@np.linalg.matrix_power(P,t)
    assert np.allclose(np.array(exact,dtype=float),j['trace'][t]['states'],rtol=0,atol=1e-10)
    assert sum(exact)==100
print('PASS 21 rows from independent exact-rational matrix powers')
a=np.array([21,1,1]);A=sum(a)
for i in range(3):
    expected_mean,expected_var=beta.stats(a[i],A-a[i],moments='mv')
    assert abs(j['unc']['mean'][i]-expected_mean)<1e-12
    assert abs(j['unc']['variance'][i]-expected_var)<1e-12
    for k in range(3):
        val=expected_var if k==i else float(-F(int(a[i]*a[k]),int(A*A*(A+1))))
        assert abs(j['unc']['covariance'][i][k]-val)<1e-12
print('PASS independent scipy marginal beta moments and exact cross-covariances')
# Exhaustive integer allocation check for reported 600 pairs and 4 decimal places.
possible=[]
for a in range(601):
    if round(a/600,4)!=.0283: continue
    for b in range(601-a):
        c=600-a-b
        if round(b/600,4)==.0417 and round(c/600,4)==.93: possible.append([a,b,c])
assert possible==j['crc']==[[17,25,558]]
print('PASS exhaustive integer feasibility for published CRC row')
assert np.allclose(j['hiv'],[float(F(c,1734)) for c in [1251,350,116,17]],rtol=0,atol=1e-15)
assert np.allclose(j['miss']['bounds'],[[.65,.75],[.2,.3],[.05,.15]],rtol=0,atol=1e-15)
# Invert score test, rather than using JS closed-form implementation.
expected=brentq(lambda p: 20*p/(1-p)-1.959963984540054**2,1e-10,.9999)
assert abs(j['wilson'][1]-expected)<1e-12
print('PASS historical HIV normalization, missingness bounds, score-test inversion')
