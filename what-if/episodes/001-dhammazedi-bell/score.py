# Score for this episode. Run inside studio/mix.py, which provides the instruments.
c=C; hook=[5,None,7,8,9,None,8,7,10,None,9,7,8,None,5,None]; walk=[5,None,None,7,None,8,None,7,5,None,None,4,None,5,None,None]; low=[0,None,2,None,0,None,3,2]; hope=[7,8,9,10,12,None,10,9,10,None,12,14,12,10,9,10]
groove(0,c['dagon'],.155,hook,1,[38,43],1,0,[(50,57,62),(55,59,62)])
groove(c['dagon'],c['brito'],.24,walk,.95,[38,43,45],.35,0,[(50,57,66),(55,59,67),(57,64,69)])
groove(c['brito'],c['raft'],.19,low,.8,[38,37],.9,0,[(38,50,53),(37,49,56)])
groove(c['raft'],c['snap'],.17,low,.9,[38,41],1,0,[(50,53,57),(49,53,58)])
for t0,t1 in((c['snap'],c['sky']),): add(mus,t0,strings(38,t1-t0+.2,.05),.3); add(mus,t0,strings(49,t1-t0+.2,.05,.3,2600),.12); add(mus,t0,strings(50,t1-t0+.2,.05,.3,2600),.12)
groove(c['sky']+.05,c['dive'],.16,hope,1.0,[43,45],1,0,[(55,62,67,71),(57,61,64,69)])
groove(c['dive'],c['burst'],.145,hook,1.0,[38,41,43],1.2,0,[(50,57,62),(53,57,65),(55,59,67)])
groove(c['burst'],c['hit1'],.145,hope,.9,[45],1,0,[(57,61,64,69)])
groove(c['hit1']+.9,c['nobody'],.29,[12,None,10,None,9,10,None,7],.8,[43,38,45],0,0,[(55,62,67,71),(50,57,62,66),(57,61,64,69)])
sparse(c['nobody']+.5,c['sketch'],[9,None,7,None,5,None,4,None,5,None,None,None,2,None,None,None],.42,1,[(47,54,59),(43,50,59),(40,47,55)])
groove(c['sketch'],c['ask'],.21,[5,None,None,6,None,None,3,None],.6,[45],.25,0,[(57,64),])
groove(c['ask'],D,.155,hook,1,[38,43],1,0,[(50,57,62),(55,59,62)])
