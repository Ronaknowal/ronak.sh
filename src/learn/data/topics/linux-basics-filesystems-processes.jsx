import { Code, CodeBlock, H2, Prose } from "../../components/content";
import { Checkpoint, LessonIntro, LessonTable, Sources } from "../../components/lesson-labs/LessonElements";
import { LearningResources } from "../../components/lesson-labs/LessonInvestigation.jsx";
import TerminalExample from "../../components/lesson-labs/TerminalExample";
import PermissionLab, { PermissionModeLab } from "../../components/lesson-labs/PermissionLab";
import LinuxPathLab from "../../components/lesson-labs/LinuxPathLab";
import LinuxStreamsLab, { LinuxPipelineStatusLab, LinuxRedirectOrderLab } from "../../components/lesson-labs/LinuxStreamsLab";
import LinuxProcessLab from "../../components/lesson-labs/LinuxProcessLab";
import { LinuxInodeFigure, LinuxLayersFigure, LinuxPipelineStaticFigure, LinuxProcessTreeFigure } from "../../components/lesson-labs/LinuxFigures.jsx";
import { linuxExamples } from "../linux-command-examples.js";
import { investigationSetup, investigation } from "../linux-practice-examples";
import "../../components/lesson-labs/linux-drawing.css";

export default {
  title: "Linux Basics, Filesystems & Processes",
  readTime: "~40 min read + 75 min practice",
  hasIntegratedGuide: true,
  content: () => <div className="lesson-pilot linux-lesson">
    <LessonIntro exampleKind="Shell" prerequisites="No Linux experience required. Use a Linux terminal with Bash and ordinary user permissions, not an administrator shell."
      sections={[["1-separate-the-terminal-shell-and-operating-system", "Start here"], ["2-navigate-by-path-not-by-guessing", "Paths & files"], ["5-keep-standard-output-and-errors-distinct", "Output & errors"], ["6-understand-permissions-before-changing-them", "Permissions"], ["8-know-what-a-child-process-inherits", "Processes"], ["12-practise-a-small-investigation", "Put it together"]]}>
      An experiment produced a file, a warning and a process that seems stuck. Learn to locate the file, separate results from diagnostics, explain a permission failure and manage the correct process. Each step pairs a command with a picture of what Linux does when it runs.
    </LessonIntro>
    <Prose opening="route"><strong>Your first pass:</strong> follow sections 1–6, then 8–9 and the investigation in 12. Return to links (7), resource diagnosis (10) and shared machines (11) as deeper branches. You should finish able to explain a command's effect before running it, trace a file path, and distinguish a stopped process from one that has ended.</Prose>
    <H2>1. Separate the terminal, shell and operating system</H2>
    <Prose>Linux is the operating-system foundation used on many servers and research machines. You can work with it by typing commands instead of opening folders and clicking menus. That makes a workflow easy to record and repeat—but first you need to know which program receives each instruction.</Prose>
    <Prose>Three layers take part in every command. The drawing follows one command, <Code>ls -l data</Code>, from your keystrokes down to the operating system and back.</Prose>
    <LinuxLayersFigure />
    <Prose>Start at the top. The <strong>terminal</strong> is the window: it sends your keystrokes and displays text, nothing more, so a new theme or font changes only this layer. The keystrokes reach the <strong>shell</strong>, here Bash. It splits the line into the words <Code>ls</Code>, <Code>-l</Code> and <Code>data</Code>, finds the program called <Code>ls</Code> and starts it as a new process. That process asks the Linux <strong>kernel</strong>, which manages processes, files, permissions and devices, to read the directory <Code>data</Code>; the kernel checks permissions before answering. The listing travels back up to the terminal as plain text.</Prose>
    <Prose>Some commands never leave the shell. <Code>cd</Code> is a <strong>builtin</strong>: Bash changes its own working directory without starting a process, which is why the drawing shows it inside the shell layer. The layers also explain a common confusion: installing Bash on Windows gives you the middle layer, but the kernel and filesystem beneath it are still Windows ones.</Prose>
    <Prose><strong>Choose your practice environment:</strong> use an ordinary-user Linux terminal. On Windows, an existing Ubuntu session in WSL is suitable; PowerShell interprets a different command language. You can complete the browser explorers before setting up Linux. Their diagrams simulate small examples and never change your files or processes.</Prose>
    <section className="linux-deeper lesson-teaching-section" data-lesson-teaching=""><h3 className="lesson-teaching-section__title">Platform differences</h3><Prose>The expected outputs assume Bash, GNU coreutils and procps on a Linux system, run as an ordinary user inside a Linux filesystem such as your home directory or <Code>/tmp</Code>. Any recent release behaves the same for these examples. Git Bash/MSYS and macOS use different command versions and flags, and files under a Windows-mounted path such as <Code>/mnt/c</Code> in WSL can report different permissions and link behaviour.</Prose></section>
    <Prose>Each complete runnable example starts in a fresh temporary directory. <Code>mktemp -d</Code> creates that directory and prints its path. The setup <Code>{'lab=$(mktemp -d)'}</Code> stores that printed path under the name <Code>lab</Code>; <Code>{'cd "$lab"'}</Code> uses the stored value to enter it. Quotes keep a path together as one argument. <Code>|| exit 1</Code> stops the script if the preceding setup command fails, rather than continuing in the wrong directory.</Prose>
    <Prose>All example data is invented; no sudo is needed. Type commands without an extra prompt symbol. You may inspect <Code>$lab</Code> afterwards; temporary storage is not a place to keep work you need permanently. The diagnostic command list in section 10 is a separate set of read-only recipes for your own machine.</Prose>
    <LessonTable caption="Read a command line" headers={["Part", "Example", "Meaning"]} rows={[
      ["Program / builtin", "ls, grep, cd", "The operation to run; cd must change the current shell's directory."],
      ["Option", "-l, --help", "Changes the program's behaviour."],
      ["Argument", "data/run.csv", "A value such as a path."],
      ["Quoting", '"run 1.csv"', "Keeps the space inside one argument."],
      ["Option terminator", "--", "For supporting commands, subsequent arguments are not options."],
    ]} />
    <Prose>Use <Code>command --help</Code> or <Code>man command</Code> to learn its actual options; press q to leave many manual pagers. <Code>type</Code> or <Code>command -v</Code> reveals whether a name resolves to a builtin, alias or executable: <Code>type cd</Code> prints “cd is a shell builtin”. PATH is the ordered list of directories searched for programs; it is not the current working directory. Avoid adding writable or untrusted directories at the front of it.</Prose>

    <H2>2. Navigate by path, not by guessing</H2>
    <Prose>A directory holds names of files and other directories. A <strong>path</strong> is a route through those names. Your shell has a <strong>current working directory</strong>: the starting point for a relative route. <Code>pwd</Code> prints that starting point, <Code>ls</Code> lists entries, and <Code>cd</Code> changes it. Reading a file with <Code>head</Code> does not move your shell.</Prose>
    <Prose>A leading <Code>/</Code> starts at the root. Otherwise start where you are. A <Code>.</Code> segment stays in the same directory; <Code>..</Code> goes to its parent. Where does a path lead from where the shell stands? In the tree below, the filled “shell is here” marker shows the working directory and the amber outline shows how far the lookup has reached. Type a path, change the starting directory or pick an example, then step through each segment.</Prose>
    <LinuxPathLab />
    <Prose>The marker for the shell moves only on the last step of a successful <Code>cd</Code>: the whole path is resolved first. Try the absolute path <Code>/project/reports</Code> from two different starting directories, then delete its first slash. Without the slash, the lookup searches the starting directory for an entry called <Code>project</Code>, and the tree has none there. The pictured tree is fixed: every directory can be searched, and there are no symbolic links or mounts. Repeated slashes count as one separator, and <Code>..</Code> at <Code>/</Code> stays at <Code>/</Code>.</Prose>
    <Prose>The runnable version below creates the same small project in a fresh temporary directory, shown as <Code>LAB</Code> in the output. The same relative-path rules apply; the absolute prefix is different.</Prose>
    <TerminalExample example={linuxExamples.paths}><Prose>The dot-prefixed note appears because ls uses -A. After moving into data/raw, pwd identifies the location; the output substitutes LAB for the random temporary prefix. The space-containing filename remains one argument. Two parent steps return to the project root before find searches data.</Prose></TerminalExample>
    <Prose>An absolute path starts at /, the filesystem root. A relative path starts from the current working directory. Dot means the current directory and dot-dot means its parent. A user's home is commonly /home/name; root's home is usually /root, which is not the same thing as /. Use pwd before a command whose destination matters.</Prose>
    <LessonTable caption="Common locations and their role" headers={["Location", "Typical purpose", "Practical consequence"]} rows={[
      ["/home", "Ordinary user homes", "Keep personal work within your permitted area."],
      ["/etc", "System configuration", "Do not edit it casually to fix a project-local issue."],
      ["/tmp", "Temporary files", "Retention is not guaranteed; use for disposable work."],
      ["/var", "Changing system data, including many logs", "Access and retention depend on the service."],
      ["/usr", "Installed programs and shared resources", "Package management normally owns these files."],
      ["/proc", "Virtual process/kernel information", "These are not ordinary persistent disk files."],
      ["/mnt, /media", "Common mount locations", "Different filesystems may have different semantics and capacity."],
    ]} />
    <Prose>Linux paths are typically case-sensitive: Data and data need not be the same directory. A leading dot is a naming convention that normal ls hides, not encryption. Quote expanded paths as <Code>{'"$HOME/project notes"'}</Code>. Tilde expansion has special shell rules; a quoted literal "~" is not a reliable substitute for your home path. With symlinks, logical and physical paths can differ; pwd -P shows the physical directory resolution.</Prose>

    <H2>3. Copy, move and remove deliberately</H2>
    <Prose>Now that you can name a file by its path, the next question is what each file command does to those names. The programme below copies a file, edits the copy, renames it and removes it, then checks that the original survived. Before reading the output, predict which names exist after each line.</Prose>
    <TerminalExample example={linuxExamples.files}><Prose>Cp creates a separate copy, so editing it leaves source unchanged. Mv renames the copy within this filesystem. Rm removes only the named disposable copy. The checks confirm that the original still exists. These steps are safe because the target was created in this example's new directory.</Prose></TerminalExample>
    <Prose>Existing destinations can be overwritten by ordinary copy/move operations. Inspect both source and destination first; an interactive confirmation option may help during manual work, but is not a substitute for correct paths. Moving across filesystems can require copying and then removing the source, so it is not necessarily an instantaneous atomic rename.</Prose>
    <Prose>Rm is not a guaranteed desktop recycle-bin operation. Recursive deletion expands the scope enormously; avoid it until the resolved directory and its contents have been checked and you explicitly intend the removal. Do not build deletion lists by parsing ls. Spaces, newlines, wildcard expansion, symlinks and option-like names make “clever” cleanup commands dangerous.</Prose>
    <Prose>Touch creates an empty file if absent or updates timestamps if present; it does not empty existing content. Mkdir -p creates missing parents and tolerates an already-existing directory. File extensions are conventions: a .csv suffix does not prove a file is valid CSV or safe to parse.</Prose>

    <H2>4. Find files and read evidence</H2>
    <Prose>Ask two different questions: <strong>where is the file?</strong> Use <Code>find</Code>. <strong>Which lines inside it matter?</strong> Use <Code>grep</Code>. The next example also sends grep's matching lines straight into a counting program with the <Code>|</Code> symbol, a <strong>pipe</strong>. To see what a pipe connects, you need one more fact: every process starts with three numbered channels, called <strong>file descriptors</strong>. Descriptor 0 (standard input, stdin) is where it reads, 1 (standard output, stdout) is where it writes results, and 2 (standard error, stderr) is where it writes diagnostics. Here is the pipeline from the example, <Code>grep -F WARN logs/run.log | wc -l</Code>.</Prose>
    <LinuxPipelineStaticFigure />
    <Prose>grep opens <Code>logs/run.log</Code> because the filename is its argument, so its own stdin goes unused. Its stdout feeds the pipe, which carries the two matching lines into the stdin of a second process, <Code>wc -l</Code>. wc counts them and writes <Code>2</Code> to the terminal. Both processes keep stderr pointed at the terminal, so a diagnostic from either would appear on screen instead of entering the count. Each process also ends with an <strong>exit status</strong>, a small number where 0 usually means success; for a pipeline Bash reports the last command's status.</Prose>
    <TerminalExample example={linuxExamples.search}><Prose>Grep -n prints original line numbers, so WARN appears at lines 2 and 4. -F treats WARN as literal text rather than a regular expression. The pipe sends those two lines into wc -l. A quiet search for SUCCESS produces exit status 1 because there is no match; that is different from a read or syntax error.</Prose></TerminalExample>
    <Prose>Find searches filesystem entries; grep searches content. Quote '*.log' so find receives the pattern instead of the shell expanding it first in the current directory. Add -type f when you want regular files. For large source trees, rg is often convenient when installed; understand ignore and hidden-file defaults rather than assuming every search tool examines the same files.</Prose>
    <LessonTable caption="Inspect without loading everything at once" headers={["Tool", "Use", "Caution"]} rows={[
      ["ls -lah / stat", "Metadata, sizes and permissions", "Human-oriented listings are not a safe filename parser."],
      ["head / tail", "Beginning or end of a text file", "A preview does not validate the entire dataset."],
      ["less", "Page through large text", "Use / to search and q to leave; binary data may be unsuitable."],
      ["tail -f", "Follow appended log lines", "Ctrl-C stops the follower, not the service writing the log."],
      ["file", "Inspect likely content type", "Identification is a heuristic, not a security guarantee."],
      ["wc -l", "Count newline characters", "An unterminated final line changes what this count means."],
    ]} />
    <Prose>Nonzero statuses have command-specific meanings: grep uses 1 for “no line matched” and 2 for an error such as a missing file. Inspect $? immediately if using it, because the next command replaces it. The if statement in the example handles grep's result without mistaking “no match” for a successful discovery. Larger error-handling patterns belong in the separate Bash lesson.</Prose>

    <H2>5. Keep standard output and errors distinct</H2>
    <Prose>Section 4 showed that a process writes results and diagnostics on different descriptors. Both usually appear in your terminal, which can make them look like one thing. A message on stderr is not itself proof of failure: the program also returns an exit status. The shell decides where each descriptor goes before the program starts, by reading the redirections you add to the command.</Prose>
    <Prose>Where does each stream go when you add a redirection? The small program below writes <Code>metric=18</Code> to stdout and <Code>warning: tiny sample</Code> to stderr. Choose the instruction written after it and follow the two lines to their destinations.</Prose>
    <LinuxStreamsLab />
    <Prose>Compare “Save results” with “Separate files”, then “Count result lines”: which descriptor does each instruction move, and which does it leave on the terminal? The pipe is the same connection as in section 4, so only stdout enters wc. To run a route yourself, use the first command of the next example in a fresh directory and change only what follows the closing quote.</Prose>
    <TerminalExample example={linuxExamples.streams}><Prose>The first subprocess writes a metric to standard output and a warning to standard error. Separate redirects capture each stream. Append adds a second result line; the count becomes two. The final command combines both streams in one file in the order this small program emits them.</Prose></TerminalExample>
    <LessonTable caption="Three standard file descriptors" headers={["Descriptor", "Default role", "Shell operation"]} rows={[
      ["0: stdin", "Input", "< file supplies file contents as input."],
      ["1: stdout", "Normal results", "> file creates/truncates; >> file appends."],
      ["2: stderr", "Diagnostics", "2> file redirects errors separately."],
      ["pipe |", "Connect stdout to another command's stdin", "Stderr does not automatically travel through this pipe."],
    ]} />
    <Prose>A <Code>{">"}</Code> redirect can empty an existing output file before the program even starts. Use <Code>{">>"}</Code> when you intend to append; never use the same file as both input and truncating output. Keep separate error logs when diagnostics must not corrupt machine-readable metrics.</Prose>
    <section className="linux-deeper lesson-teaching-section" data-lesson-teaching=""><h3 className="lesson-teaching-section__title">Deeper: redirection order and pipeline status</h3>
      <Prose>Redirections are processed left to right, and <Code>{"2>&1"}</Code> copies the destination descriptor 1 has <em>at that moment</em>; it does not follow later changes. Does the order of two redirections matter? The table below records where descriptors 1 and 2 point after each step; the amber cell is the one that step sets.</Prose>
      <LinuxRedirectOrderLab />
      <Prose>With <Code>{"> combined.txt 2>&1"}</Code>, stdout moves to the file first, so the copy sends stderr there too. Reversed, stderr copies the terminal before stdout moves, and the warning stays on screen.</Prose>
      <Prose>A pipeline normally reports the last command's status in Bash, so an earlier stage can fail while the pipeline as a whole reports success. Which status do you see when the first program fails? The pipeline below is the stream program from above piped into <Code>wc -l</Code>.</Prose>
      <LinuxPipelineStatusLab />
      <Prose>Bash keeps every stage's status in the array <Code>PIPESTATUS</Code>, read immediately after the pipeline. <Code>set -o pipefail</Code> makes the pipeline report the last nonzero status instead of the last command's. Avoid trusting a result solely because the final wc or writer succeeded. The Bash lesson develops deliberate error handling further.</Prose>
    </section>

    <H2>6. Understand permissions before changing them</H2>
    <Prose>Knowing a filename does not automatically give a process access to its contents. Linux first has to follow the path through its directories, then check the requested operation on the file. Each file and directory carries three permission letters, and they mean different things on the two kinds of object.</Prose>
    <LessonTable caption="What r, w and x allow" headers={["Letter", "On a file", "On a directory"]} rows={[
      ["r: read", "Read the contents", "List the names inside"],
      ["w: write", "Change the contents", "Create, rename or remove entries (with x too)"],
      ["x: execute / search", "Try to run it as a program", "Look up a known name inside it"],
    ]} />
    <Prose>So a directory's <strong>search</strong> permission (its x) lets you reach an entry by name, and the file's <strong>read</strong> permission lets you read its bytes. These are separate checks. In the drawing you are a member of the owning group of both <Code>data</Code> and <Code>run.csv</Code>, but not their owner, so Linux uses the group bits; it does not add owner, group and other permissions together. Which check stops <Code>cat /project/data/run.csv</Code>? Change the group bits and follow the lookup down the path.</Prose>
    <PermissionLab />
    <Prose>Turn on all three bits, then remove <Code>r</Code> on <Code>data/</Code>: the names can no longer be listed, yet cat still works, because reaching a known name needs only search. Then remove <Code>r</Code> on <Code>run.csv</Code> while keeping <Code>x</Code> on the directory, and watch the failure move down to the file. The drawing keeps <Code>/</Code> and <Code>/project</Code> searchable, and it has no root privileges, access control lists or special mode bits.</Prose>
    <Prose>Ordinary mode bits have three classes: owner, matching group, and other. Within a class, read is 4, write 2, execute/search 1; add them to form the octal digit. Mode 640 therefore means owner read/write, group read, other none. The long form -rw-r----- begins with a file-type character, then three groups of three permission positions. Exactly one class applies to you: owner first, otherwise matching group, otherwise other. Which digit applies, and what does it allow? Pick a mode, who you are and the kind of object.</Prose>
    <PermissionModeLab />
    <Prose>Test the class rule with <Code>047</Code>: the owner has no access bits at all, and a denied owner does not fall back to the group's or other's bits. The list assumes every parent directory can be searched.</Prose>
    <TerminalExample example={linuxExamples.permissions}><Prose>The regular file has mode 640. A directory with mode 600 lets its owner read entry names and has a write bit, but lacks search permission, so opening value.txt through it fails. Mode 700 restores traversal. In the subshell, umask 077 removes group/other permissions from ordinary new-file and directory creation, producing 600 and 700.</Prose></TerminalExample>
    <Prose>Directory execute means search/traverse, not “run this directory.” Reading file contents also requires traversal of the relevant parent directories. Creating or removing entries normally needs write and search permissions on the containing directory. Thus a read-only file can sometimes be deleted by someone permitted to modify its directory; the file's write bit is not a deletion lock. Sticky directories such as shared temporary directories add restrictions.</Prose>
    <Prose>Umask removes permission bits from the mode a program requests; it is not decimal subtraction. Ordinary file creation typically requests no execute bits, so a permissive umask does not make every new file executable. Default ACLs and filesystem policies can affect real results. Chmod changes mode bits; chown changes ownership and often requires privileges. Neither is a universal repair for a path or mount problem.</Prose>
    <Prose>Do not respond to every permission error with sudo or mode 777. Identify who you are with id, inspect ownership and every relevant parent path, and request only the access required. Root/capabilities, ACLs, security modules and mount options extend this basic model. A script also needs an appropriate interpreter or executable format; the x bit alone does not make arbitrary bytes runnable.</Prose>
    <Checkpoint prompt="A file is readable, but its parent directory denies search permission. Why can cat still fail?">
      <Prose>The kernel must resolve the pathname through the parent first. File read permission alone does not grant that traversal. Check directory search bits and other applicable restrictions rather than broadening the file mode blindly.</Prose>
    </Checkpoint>

    <H2>7. Distinguish file content from directory entries</H2>
    <section className="linux-deeper lesson-teaching-section" data-lesson-teaching=""><h3 className="lesson-teaching-section__title">Deeper branch: hard links, symbolic links and disk space</h3>
    <Prose>Section 2 said a directory holds names. What does each name actually point to? The drawing shows one directory before and after a rename, with the file records the names lead to.</Prose>
    <LinuxInodeFigure />
    <Prose>Read the directory as a two-column table: each <strong>entry</strong> pairs a name with an <strong>inode</strong> number. The inode is the file's record within one filesystem: its type, owner, mode, times, a link count and where its data lives. <Code>record.txt</Code> and <Code>hard.txt</Code> both name inode 1042, so they are two <strong>hard links</strong> to one file, and its link count is 2. <Code>shortcut.txt</Code> names a different inode, a <strong>symbolic link</strong>, whose content is just the path <Code>record.txt</Code>; following it means looking that name up again in the directory. After <Code>mv record.txt renamed.txt</Code> only the entry's name changes. Inode 1042 and its data are untouched, so <Code>hard.txt</Code> still works, but no entry is called <Code>record.txt</Code> any more and the symbolic link dangles. The inode numbers here are examples; <Code>ls -i</Code> shows the real ones.</Prose>
    <TerminalExample example={linuxExamples.links}><Prose>Stat's first column is the link count: 2 for both hard-linked names, 1 for the symbolic link, which is a file of its own. The hard link is another name for the same underlying file, confirmed by -ef. The symbolic link stores the pathname record.txt. Renaming that path leaves the hard link usable but the symbolic link dangling. A relative symlink target is interpreted from the link's containing directory, not the caller's working directory.</Prose></TerminalExample>
    <Prose>Ordinary hard links cannot cross filesystems, because an inode number means something only within its own filesystem, and directory hard linking is restricted. A symbolic link can name a target on another filesystem or a target that does not currently exist. Tools differ in whether they follow links; inspect their options before copying, searching or changing permissions recursively.</Prose>
    <Prose>Removing one hard-link name does not delete the contents while another link still exists. Open file descriptors can also keep unlinked data alive until closed. This helps explain why deleting a large open log might not immediately free space—investigate the owning service rather than repeatedly deleting more files.</Prose>
    </section>

    <H2>8. Know what a child process inherits</H2>
    <Prose>A program file is a set of instructions stored on disk. A <strong>process</strong> is a running instance with its own identity and state. When your shell starts another program, we call the shell its parent and the new process its child. Two launches can run the same program while keeping separate state.</Prose>
    <Prose>A shell variable is a named value. <Code>export</Code> makes a value part of the environment passed to subsequently launched programs. It does not turn the value into a global variable shared by every process. The drawing shows one shell and two children it starts; each box lists what that process holds.</Prose>
    <LinuxProcessTreeFigure />
    <Prose>Linux gives every process a number, its <strong>PID</strong>; a child also records its parent's PID as its PPID. When bash (PID 4200) starts a child, the child begins with a copy of the exported variables and of the working directory: both children start in <Code>/project</Code> with <Code>LESSON_MODE=local</Code>, and neither receives <Code>RUN_ID</Code>, which was never exported. The second child then sets <Code>LESSON_MODE=child</Code>. That changes its own copy only; nothing travels back up, so the parent still has <Code>local</Code>. The PIDs are examples; yours will differ.</Prose>
    <TerminalExample example={linuxExamples.environment}><Prose>A non-exported shell variable is absent in the child. Export makes it available to later children. A child changing its own value does not update the parent. A one-command assignment supplies once only to that process; the parent's local value remains local.</Prose></TerminalExample>
    <Prose>A process starts with a working directory and environment supplied by its parent. A Python program, notebook kernel and shell may therefore resolve the same relative filename or program name differently. Inspect the actual environment where the failing command runs. An environment variable is a string convention interpreted by a program, not a typed setting enforced by Linux.</Prose>
    <Prose>Do not dump the entire environment into a public bug report: it can contain secrets. Prefer targeted checks that avoid printing credential values. Changing PATH or activating an environment changes command selection in that shell; it does not automatically replace an already-running notebook kernel.</Prose>

    <H2>9. Identify and manage your own process</H2>
    <Prose>Putting <Code>&amp;</Code> after a command lets the shell accept another command while the child is still alive, and <Code>$!</Code> holds that child's PID. A <strong>signal</strong> is a request or notification sent to a process. Pausing, continuing and terminating are different operations. What changes when you pause, continue and end a child? The diagram shows the states one <Code>sleep 60</Code> child can be in and the signal or command that moves it between them. Use the buttons; the current state and the edge just taken turn amber.</Prose>
    <LinuxProcessLab />
    <Prose>End child is unavailable while the child is stopped: a TERM sent to a stopped process stays pending until SIGCONT lets it run, and only then does it terminate. SIGKILL is the exception; it ends even a stopped process. After termination the kernel keeps a small record holding the exit status until the parent collects it with <Code>wait</Code>; until then the ended process is called a <strong>zombie</strong>. The diagram leaves out the timer expiring by itself after 60 seconds.</Prose>
    <Checkpoint prompt="Pause the child in the explorer. Has it finished? Continue it, then end it: what extra information does wait retrieve?">
      <Prose>A paused child still exists. Continuing resumes the same process. After this sleep process terminates, wait retrieves its termination status; it does not restart it or undo anything. A program that writes files can leave those changes behind even after termination.</Prose>
    </Checkpoint>
    <TerminalExample example={linuxExamples.process}><Prose>Ampersand starts sleep in the background; $! captures that child's PID. Ps confirms the command name. TERM requests termination, and wait retrieves the child's termination status. Bash may already have reaped the operating-system process and kept that status for you. Bash reports 143 for termination by signal 15 here: 128 + 15. That encoding is shell-specific context, not a universal application error number.</Prose></TerminalExample>
    <Prose>A PID identifies a process at a point in time and can later be reused. Check the owner, command, start time and context before acting on a remembered PID. On a shared server, do not terminate by broad name matching just because a process contains “python.” A training run, notebook kernel and service can all share that executable name.</Prose>
    <LessonTable caption="Common process controls" headers={["Action", "Meaning", "Boundary"]} rows={[
      ["Ctrl-C", "Usually sends SIGINT to the terminal's foreground process group", "The program can handle it; it is not an undo operation."],
      ["Ctrl-Z", "Usually stops the foreground job", "It remains present; stopped does not mean finished."],
      ["jobs / fg / bg", "Inspect or resume this shell's jobs", "Job numbers are not global PIDs."],
      ["kill -TERM PID", "Request termination", "Allows handling/cleanup if the program implements it."],
      ["SIGKILL", "Forced termination without a catchable handler", "Last resort after identification; no application cleanup opportunity."],
      ["wait PID", "Wait for a child if needed and retrieve its status", "The shell must own the child; not a general wait for any PID."],
    ]} />
    <Prose>Stopping a process does not roll back files or database writes. Prefer a program's supported shutdown or scheduler cancellation mechanism. A background ampersand is not a guarantee of surviving logout; use the approved job scheduler, service manager or persistent session workflow for long-running work. Sending a zombie more kill signals does not reap it; only its parent's wait does.</Prose>

    <H2>10. Diagnose resource problems methodically</H2>
    <section className="linux-deeper lesson-teaching-section" data-lesson-teaching=""><h3 className="lesson-teaching-section__title">Deeper branch: investigate a slow job or a full disk</h3>
    <Prose>“The job is slow” can mean CPU saturation, memory pressure, storage latency, waiting for a network service or a blocked process. Begin with read-only observations. The following commands are inspection recipes, not fixed-output demonstrations: device names, PIDs and measurements depend on your machine.</Prose>
    <CodeBlock language="bash">{`df -h .
df -i .
du -sh ./outputs
free -h
ps -u "$USER" -o pid,ppid,stat,%cpu,%mem,etime,args
ss -ltn`}</CodeBlock>
    <LessonTable caption="Interpret resource evidence" headers={["Tool", "Question", "Common misreading"]} rows={[
      ["df -h", "How full is the filesystem containing this path?", "Not the size of only your project."],
      ["df -i", "Are inode slots exhausted?", "Free bytes alone may not allow more tiny files."],
      ["du -sh", "How much storage is attributed to this directory?", "Sparse files, hard links, permissions and open unlinked files affect comparisons."],
      ["free -h", "How is system memory being used?", "Low free memory is not identical to low available memory; caches can be reclaimed."],
      ["ps / top", "Which processes exist and how are resources used?", "A process's virtual address size is not all resident RAM; CPU measures have sampling context."],
      ["ss -ltn", "Which TCP sockets are listening?", "A listening port does not prove application health or external reachability."],
    ]} />
    <Prose>Du may itself traverse a large tree, so scope it to the area you need. If a filesystem is full, inspect ownership and retention policy before deleting anything. If a process is waiting, read its relevant logs before starting duplicate jobs. Service status and logs may be available through systemctl or journalctl on systemd systems, but those tools are not universal in containers or every WSL setup.</Prose>
    </section>

    <H2>11. Work safely on remote and shared machines</H2>
    <section className="linux-deeper lesson-teaching-section" data-lesson-teaching=""><h3 className="lesson-teaching-section__title">Deeper branch: remote sessions, packages and shared infrastructure</h3>
    <Prose>An SSH session starts a shell on another machine. Confirm host and working directory before acting; the same-looking prompt can hide a different filesystem. Verify a new or changed host-key fingerprint through a trusted channel rather than disabling host checking. Protect private keys and use the organisation's authentication method.</Prose>
    <Prose>Use the machine's package manager and administrator process for system software; project environments are better for project-specific Python dependencies. Do not pipe an unknown downloaded script directly into a privileged shell. A container shares a host kernel and has its own namespaces/mounts; it is not simply a folder or a full virtual machine, and a mounted host path can expose real host data.</Prose>
    <Prose>When seeking help, share the exact command, relevant path context, expected behaviour, exit status and a minimal redacted error. Avoid uploading full private logs or credentials. Check permissions and resource observations first; a reproducible, focused report is more useful than a list of destructive commands already attempted.</Prose>
    </section>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>12. Practise a small investigation</H2>
    <section className="linux-mission" aria-label="Linux project investigation">
      <h3>Find the measurements and explain the warning report</h3>
      <p>You are working inside a project's <Code>reports</Code> directory. Your teammate needs the first reading from a CSV and a report of the warning lines. Create this disposable project, then solve the tasks without opening the solution.</p>
      <CodeBlock language="bash">{investigationSetup}</CodeBlock>
      <ol>
        <li>Find the CSV under the sibling <Code>data</Code> directory. Read its header and first measurement, keeping the space-containing filename as one argument.</li>
        <li>Save WARN lines from <Code>../logs/run.log</Code>, with original line numbers, to <Code>warnings.txt</Code> in the current directory. Keep the original log unchanged.</li>
        <li>Count the saved warning lines. Search for SUCCESS and interpret the status when it is absent.</li>
        <li>Explain which commands read data, which create output, and whether any of them change your current directory.</li>
      </ol>
      <details><summary>Hint: choose a tool for each question</summary><p>From reports, <Code>..</Code> reaches the project directory. Use find for filenames, head for a preview, grep -n -F for matching lines, and a redirect for the report. A redirect writes a file; it does not change directories. Check a command's status before running another command.</p></details>
      <details><summary>Show the complete solution and expected output</summary>
        <p>This independent solution includes a fresh copy of the setup so you can run the whole block.</p>
        <TerminalExample example={investigation}><Prose>The two warning lines retain positions 2 and 4 from the original log. Only the report is written; find, head and grep read their inputs. The final search status 1 means no matching SUCCESS line, not that the file was unreadable. The shell stays in reports after setup.</Prose></TerminalExample>
      </details>
      <details><summary>Transfer task: a third warning</summary><p>In the disposable project, append <Code>WARN reviewed</Code> followed by a newline to the log. Predict the new line numbers and count, then rerun your report commands. Would appending the regenerated report to the old <Code>warnings.txt</Code> give the same count?</p><details><summary>Check your reasoning</summary><p>The report contains lines 2, 4 and 5 and counts 3. Rebuilding it with a truncating redirect avoids duplicating the previous report; appending an entire regenerated report would count the old matches again, giving 5.</p></details></details>
    </section>
    <Checkpoint prompt="A directory holds a file named results 2024.csv and a directory backup. You type cp results 2024.csv backup/ without quotes. Which arguments does cp receive, what happens, and how do you fix the command?">
      <Prose>The shell splits the line at the unquoted space, so cp receives three arguments: results, 2024.csv and backup/. It treats the last as the destination directory and the first two as separate source files. Neither exists, so cp reports “cannot stat 'results'” and “cannot stat '2024.csv'”, exits with status 1 and copies nothing. Quote the name as one argument: cp -- "results 2024.csv" backup/.</Prose>
    </Checkpoint>
    <Checkpoint prompt="You own a directory drafts with mode 300; inside it is plan.txt with mode 600. Can you run ls drafts, cat drafts/plan.txt and touch drafts/new.txt? After chmod 400 drafts/plan.txt, can rm -f drafts/plan.txt still remove it?">
      <Prose>You are the owner, so only the first digit applies: 3 = 2 + 1, write and search, no read. ls drafts fails with “Permission denied” (status 2) because listing needs r. cat works: x lets the kernel look up the known name, and the file's own 6 includes r. touch drafts/new.txt creates an entry, which needs w and x on the directory, so it succeeds. rm also changes only the directory, so it removes plan.txt even after chmod 400 makes the file read-only. Without -f, rm would first ask whether to remove a write-protected file. Restore the directory with chmod 700 drafts.</Prose>
    </Checkpoint>
    <Checkpoint prompt="A script train.sh prints both accuracy=0.91 and warning: slow epoch with plain printf, so both go to standard output. You run bash train.sh > metrics.txt 2> warnings.txt. What does each file contain, and what would you change?">
      <Prose>metrics.txt receives both lines and warnings.txt is empty, because both were written to descriptor 1. A redirection chooses where a descriptor goes; it cannot sort lines that arrive on the same descriptor. Change the script to write the warning to stderr, for example printf 'warning: slow epoch\n' &gt;&amp;2; the same command then separates them. Filtering metrics.txt afterwards with grep would depend on every warning keeping the same prefix.</Prose>
    </Checkpoint>
    <Prose><strong>Before moving on:</strong> explain an absolute versus relative path, predict where stdout and stderr go, identify a blocked permission check, and distinguish a stopped child from one that has terminated. Revisit the relevant explorer if any explanation still depends on guessing.</Prose>
    <Prose>Next in this module, <a href="/learn/topic/bash-scripting-command-line-automation">Bash Scripting &amp; Command-Line Automation</a> combines these operations into repeatable programs, with explicit arguments and failure handling. <a href="/learn/topic/os-processes-virtual-memory-isolation">OS processes and virtual memory</a> then explains scheduling and memory isolation beneath those programs. Connect back to <a href="/learn/topic/git-github-collaborative-version-control">Git</a>: its working tree is a directory on this filesystem, and shell redirects can change files that Git later reports as modified. Networking administration, service operations, security policy and cluster scheduling need deeper modules.</Prose></section>
    <Sources alternatives={<LearningResources>
      <li><a href="https://missing.csail.mit.edu/2026/course-shell/">MIT Missing Semester: Course Overview and the Shell — current notes and lecture</a>. Another guided introduction to navigation, arguments, streams and composing tools. Work through its exercises in a disposable directory after the path and stream labs.</li>
      <li><a href="https://www.youtube.com/watch?v=Z56Jmr9Z34Q">Missing Semester's 2020 shell lecture on YouTube</a> with <a href="https://missing.csail.mit.edu/2020/course-shell/">matching written notes</a>. A useful older recording for seeing commands evolve at a terminal. Core shell mechanisms remain relevant; platform-specific setup and interfaces can differ from current Linux/WSL.</li>
    </LearningResources>}>
      <li><a href="https://man7.org/linux/man-pages/man7/path_resolution.7.html">Linux pathname resolution and traversal</a></li>
      <li><a href="https://man7.org/linux/man-pages/man1/ls.1.html">GNU ls options</a></li>
      <li><a href="https://man7.org/linux/man-pages/man1/find.1.html">Find patterns and filesystem traversal</a></li>
      <li><a href="https://man7.org/linux/man-pages/man1/grep.1.html">Grep matches, fixed strings and exit status</a></li>
      <li><a href="https://man7.org/linux/man-pages/man1/bash.1.html">Bash quoting, streams, environment and jobs</a></li>
      <li><a href="https://www.gnu.org/software/bash/manual/html_node/Redirections.html">GNU Bash: redirection order and file descriptors</a></li>
      <li><a href="https://www.gnu.org/software/bash/manual/html_node/Environment.html">GNU Bash: exported variables and child environments</a></li>
      <li><a href="https://man7.org/linux/man-pages/man1/chmod.1.html">Mode bits and symbolic permissions</a></li>
      <li><a href="https://man7.org/linux/man-pages/man7/inode.7.html">Inodes, link counts and file types</a></li>
      <li><a href="https://man7.org/linux/man-pages/man7/signal.7.html">Linux signals and process handling</a></li>
      <li><a href="https://man7.org/linux/man-pages/man1/ps.1.html">Process inspection</a></li>
      <li><a href="https://man7.org/linux/man-pages/man1/df.1.html">Filesystem capacity</a></li>
      <li><a href="https://man7.org/linux/man-pages/man1/du.1.html">Directory storage accounting</a></li>
    </Sources>
  </div>,
};
