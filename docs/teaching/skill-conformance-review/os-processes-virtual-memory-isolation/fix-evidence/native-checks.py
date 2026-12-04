# Linux checks for the claims the revised drawings and practice answers make.
# Run in WSL Ubuntu: python3 -B native-checks.py  (exits nonzero on the first failed claim)
import os
import subprocess
import sys
import time

def check(name, condition, detail=""):
    print(("PASS " if condition else "FAIL ") + name + (": " + detail if detail else ""))
    if not condition:
        sys.exit(1)

# Fork/exec/wait figure: fork gives a new PID, exec keeps it, an exited child is a zombie until wait.
read_end, write_end = os.pipe()
pid = os.fork()
if pid == 0:
    os.close(read_end)
    os.write(write_end, f"{os.getpid()}\n".encode())
    os.close(write_end)
    os.execv(sys.executable, [sys.executable, "-c", "pass"])
os.close(write_end)
before_exec = int(os.read(read_end, 64).decode().split()[0])
os.close(read_end)
check("fork gives the child a new PID", pid != os.getpid(), f"parent {os.getpid()}, child {pid}")
check("the child reports the PID fork returned", before_exec == pid)

# Same claim through a pipe from the exec'd program itself.
r2, w2 = os.pipe()
pid2 = os.fork()
if pid2 == 0:
    os.close(r2)
    os.dup2(w2, 1)
    os.execv(sys.executable, [sys.executable, "-c", "import os; print(os.getpid())"])
os.close(w2)
after_exec = int(os.read(r2, 64).decode().strip())
os.close(r2)
check("exec keeps the PID", after_exec == pid2, f"fork returned {pid2}, exec'd program printed {after_exec}")
_, status2 = os.waitpid(pid2, 0)

time.sleep(0.5)
with open(f"/proc/{pid}/stat") as f:
    state = f.read().rsplit(")", 1)[1].split()[0]
check("an exited, unwaited child is a zombie", state == "Z", f"state {state}")
_, status = os.waitpid(pid, 0)
check("wait collects exit status 0", os.waitstatus_to_exitcode(status) == 0)
check("after wait the record is gone", not os.path.exists(f"/proc/{pid}"))

# Translator checkpoints: copy of the page's translate() with the new tables.
def make(page_size, tables):
    def translate(process, address, write=False):
        page, offset = divmod(address, page_size)
        entry = tables[process].get(page)
        if entry is None:
            return "unmapped"
        frame, rights = entry
        if write and "w" not in rights:
            return "protection fault"
        if frame is None:
            return "valid page: fault service required"
        return frame * page_size + offset
    return translate

lesson = {"A": {0: (0, "rx"), 1: (3, "rw"), 2: (None, "rw")}, "B": {0: (0, "rx"), 1: (5, "rw"), 2: (None, "rw")}}
t16 = make(16, {**lesson, "C": {1: (9, "rw"), 2: (8, "rw")}})
check("C's virtual 31 reaches 159", t16("C", 31) == 159, str(t16("C", 31)))
check("C's virtual 32 reaches 128", t16("C", 32) == 128, str(t16("C", 32)))
t32 = make(32, lesson)
check("32-byte pages: B's virtual 50 reaches 178", t32("B", 50) == 178, str(t32("B", 50)))
check("16-byte pages: virtual 50 is unmapped", make(16, lesson)("B", 50) == "unmapped")
check("worked example 22 -> 54 (A) and 86 (B)", (t16("A", 22), t16("B", 22)) == (54, 86))

# Worker transfer answers.
worker = """
import sys
try:
    value = int(sys.stdin.read())
except ValueError:
    print("invalid integer", file=sys.stderr)
    sys.exit(2)
print(value * value)
"""
neg = subprocess.run([sys.executable, "-c", worker], input="-2", text=True, capture_output=True, timeout=5)
empty = subprocess.run([sys.executable, "-c", worker], input="", text=True, capture_output=True, timeout=5)
check("worker -2 -> 4", neg.returncode == 0 and neg.stdout.strip() == "4")
check("worker empty -> status 2, invalid integer", empty.returncode == 2 and empty.stderr.strip() == "invalid integer")
print("all native checks passed")
