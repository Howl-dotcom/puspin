# Voice packs: one ElevenLabs take per NPC; lines separated by long pauses, split later by silence.
OWNER=["Hoy pusa! Akin 'yan!","Bumalik ka dito!","Yung ulam ko!!","Ay ang cute… TEKA, YUNG ULAM KO!","Walanghiya kang pusa ka!","Psst! Shoo! Shoo!",
 "Ano ba 'yan?!","Hala, nabasag!","Sino'ng may gawa nito?!","Ay naku, pusa na naman!","Bwisit na pusa!","Yung paninda ko!",
 "Saan na 'yon?","Nawala…","Hay naku, bahala na.","Ang bilis talaga ng pusang 'yon.",
 "Huli ka, balbon!","Ayan, huli ka!","Sa wakas!","Akala mo ha!"]
PACKS={
 "nena":OWNER,"tess":OWNER,"jun":OWNER,"dodong":OWNER,"ben":OWNER,
 "tanod":["Tanod 'to! Tumigil ka!","Ayun siya! Habulin!","Hindi ka makakatakas!","Sa barangay hall ka, pusa!","Huminto ka sa ngalan ng batas!",
   "Huli ka, balbon!","Ayan, huli ka!","Sa wakas!","Akala mo ha!","Saan na 'yon?","Nawala…","Hay naku, bahala na.","Ang bilis talaga ng pusang 'yon.","Ayan ka pala sa kahon!"],
 "ped":["Ayun yung pusa!","Grabe, ang bilis!","Uy, viral 'to!","Doon siya pumunta!","Video-han ko 'to!"],
 "totoy":["Hoy! Tsinelas ko!","Akin na 'yan!","Mamaaa! Yung tsinelas ko!","Akin na! Bleh!","Mamaaa… nawala yung tsinelas ko…"],
 "paolo":["HALA! Yung deck ko for 9AM!"],
 "jogger":["ARAY KO! Yung PR ko!"],
 "bea":["AYYY! May pusa sa selfie ko! Ang cute!"]}
TAGS={"owner":["[shouting]"]*6+["[shocked]"]*6+["[out of breath, giving up]"]*4+["[laughs triumphantly]"]*4,
 "tanod":["[shouting, blowing whistle energy]"]*5+["[laughs triumphantly]"]*4+["[out of breath, confused]"]*4+["[smug, surprised]"],
 "ped":["[excited]"]*5,"totoy":["[whining, kid voice]"]*3+["[playful, teasing]","[crying, sniffling]"],
 "paolo":["[panicked screaming]"],"jogger":["[pained yelp, then annoyed]"],"bea":["[squealing with delight]"]}
def script(k):
    t=TAGS["owner"] if k in("nena","tess","jun","dodong","ben") else TAGS[k]
    return "\n\n[long pause]\n\n".join(f"{a} {b}" for a,b in zip(t,PACKS[k]))
if __name__=="__main__":
    import sys;print(script(sys.argv[1]))
