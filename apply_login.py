import json
# letzte Bash-Eingabe mit dem neuen showLogin aus dem Verlauf holen
path="/root/.claude/projects/-home-claude/c61d73e7-4640-51f3-8405-4da68a3cecc8.jsonl"
cmd=None
for line in open(path):
  try: o=json.loads(line)
  except: continue
  msg=o.get("message",{})
  for c in (msg.get("content") or []) if isinstance(msg.get("content"),list) else []:
    if c.get("type")=="tool_use" and c.get("name")=="Bash" and "const authUI" in c.get("input",{}).get("command",""):
      cmd=c["input"]["command"]
print(bool(cmd))
if cmd:
  py=cmd.split("python3 - <<'EOF'\n",1)[1].rsplit("\nEOF",1)[0]
  py=py.replace("assert s.count(old_hide)==1; s=s.replace(old_hide,'')","s=s.replace(old_hide,'')")
  open('apply_login.py','w').write(py)