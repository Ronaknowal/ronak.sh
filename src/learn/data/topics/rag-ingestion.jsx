import { Prose, H2, H3 } from '../../components/content';
import { Math as InlineMath, MathBlock as SharedMathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { FilterPlacementFigure, IngestOpeningFigure, LineageMapFigure, VersionDiffFigure } from '../../components/lesson-labs/RagIngestDrawings.jsx';
import { FreshnessClocksLab, LineageSyncLab, PermissionFilterLab } from '../../components/lesson-labs/RagIngestLabs.jsx';
import { Table } from '../../components/lesson-labs/RagIngestShared.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/rag-ingestion.css';

const CODE = '/learn-code/rag-ingestion/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={CODE + file} language={language} title={file} filename={file} />;
const Output = ({ file }) => <RemoteCodeBlock source={CODE + file} language="output" title={file} filename={file} />;
const MathBlock = ({ children, label }) => <div className="rgi-math" tabIndex={0} role="region" aria-label={label}><SharedMathBlock>{children}</SharedMathBlock></div>;
const lesson = (id, anchor = '') => `/learn/path/full-curriculum/${id}?module=large-language-models${anchor ? `#${anchor}` : ''}`;
const topic = (id, anchor = '') => `/learn/topic/${id}${anchor ? `#${anchor}` : ''}`;
/** Inline code with break opportunities after . _ : / # - and never inside a word. */
const C = ({ children }) => <code>{String(children).split(/(?<=[._:/#-])/).flatMap((p, i) => (i ? [<wbr key={i} />, p] : [p]))}</code>;

const FAILURES = [
  ['Stale passage', 'an answer quotes text the page no longer contains', 'entry version differs from the store’s current version (invariant 1)', 'upsert by document id; diff chunk keys; reconcile every sync'],
  ['Withdrawn document still answers', 'a deleted page keeps being retrieved and cited', 'entries whose document is not in the store listing (invariant 2)', 'compare the full listing with the index, or consume delete events; tombstone, then purge'],
  ['Old permissions', 'a user is shown, or refused, a page against its current access list', 'entry access list differs from the document’s (invariant 3)', 'treat permission changes as updates that rewrite every chunk’s metadata'],
  ['Forbidden chunk reaches the prompt', 'private text appears in an answer, or in its citations', 'a search for each user returns a chunk outside their groups (invariant 4)', 'filter before ranking with trusted group ids; never filter only the output'],
  ['Empty or irrelevant slots', 'fewer sources than requested, or permitted but unrelated ones', 'slots filled per query; score of the best permitted chunk', 'filter first; let the generator say it does not know; over-fetch only as a last resort'],
  ['Stale cached answer', 'the index is current but the user still gets the old answer', 'cached citations that fail the citation check (invariant 5)', 'key the cache by permission set; drop entries when a cited version changes'],
  ['Unverifiable citation', 'a citation names a page but not which version or where', 'citations without version id and span', 'store chunk key, version id and character span with every citation'],
  ['Phantom changes', 'every sync re-embeds pages that nobody edited', 'embeddings per sync against edits per sync', 'normalise text before hashing; hash content and metadata separately'],
  ['Document out of date in the world', 'the index faithfully serves a page that is itself wrong', 'page age, review date and owner', 'review dates, owners and expiry on pages; not an indexing fix'],
];

function RagIngestionLesson() {
  return <div className="lesson-flow rgi-flow">
    <section>
      <Prose>{'Kestrel Robotics, an invented 40-person company, has an assistant that answers staff questions from its handbook. On 20 October 2026 three people ask it something. Each gets a fluent answer with a citation, and each answer is wrong: one quotes an allowance that changed five days earlier, one quotes a draft that was deleted that morning, and one shows a contractor a page only engineers may read. Retrieval worked every time; the trouble is in what the index held. This lesson builds the part of a retrieval system that decides what the index holds and proves it: ingestion that tracks document versions, citations that can be checked later, updates and deletions that actually reach the index, and permission checks that run before ranking.'}</Prose>

      <Prose opening="summary"><strong>{'You will learn to'}</strong>{' give every document a stable id and every version a content hash; chunk a page so each chunk knows its document, version and character span; store citations that can be checked against the exact text that was shown; sync an index with create, update, permission-change and delete events, and show what an append-only or delete-blind pipeline leaves behind; place a permission filter where it cannot leak; tell document, index and cache freshness apart and bound how stale each can be; and test all of it on a small, fixed set of documents and users whose correct results are known.'}</Prose>

      <Prose opening="prerequisites"><strong>{'Prerequisites:'}</strong>{' '}<a href={lesson('retrieval-augmented-generation-rag')}>{'Retrieval-Augmented Generation (RAG)'}</a>{' (chunks, embeddings, cosine ranking, the prompt with numbered sources, and its section 10 on index updates, which this lesson takes much further); '}<a href={topic('scientific-file-formats-schemas-reliable-data-i-o', '7-publish-a-complete-update')}>{'Scientific File Formats, Schemas & Reliable Data I/O'}</a>{' (content hashes, manifests and publishing a complete version). '}<a href={lesson('embedding-models-vector-databases')}>{'Embedding Models & Vector Databases'}</a>{' explains how vector databases filter and delete inside their indexes; this lesson needs only the idea and links there for the mechanics. The programmes use Python 3.12 and the small all-MiniLM-L6-v2 embedding model on a CPU.'}</Prose>

      <Prose opening="route">{'First pass: sections 1 to 8 in order. They build one ingestion record, then follow it through updates, deletions, permissions and caches, with a lab at sections 6, 7 and 8. Section 9 turns everything into tests, section 10 maps the scratch code to LangChain’s indexing API and FAISS, and section 11 is a diagnosis table to come back to. The handbook, its three snapshots and the users were written for this lesson; every number in the text is printed by one of its programmes.'}</Prose>
    </section>

    <section>
      <H2>{'1. Three answers that cite real text and are still wrong'}</H2>

      <Prose>{'Here is what the three people saw. The handbook has ten pages, each readable by some of four groups: staff, contractors, engineering, and HR or managers. Sam is an engineer, Priya leads HR, Dana is a contractor.'}</Prose>

      <IngestOpeningFigure />

      <Prose>{'None of these is a retrieval failure in the sense of the RAG lesson: in each case the retriever found the chunk closest to the question. The first answer comes from an answer cache that still held a reply built on 1 September, before the travel policy changed. The second comes from an index that adds and updates pages but never asks which pages have disappeared. The third comes from an index that ranks every chunk and leaves access checks to someone else. Three different stores went out of step with the document store: the answer cache, the index, and the permissions copied into the index.'}</Prose>

      <Prose>{'Each answer also shows why a citation alone does not settle anything. The first citation names the right page and section, and the quoted words really were on that page, in an older version. A citation that says only “Travel policy › Meals” cannot be checked, because the page it names has changed. To check it, the system must know which version was quoted and where in it. That record is called '}<strong>{'lineage'}</strong>{': the chain from a source document through every transformation to the answer. The rest of the lesson builds it.'}</Prose>
    </section>

    <section>
      <H2>{'2. The lineage of one answer'}</H2>

      <Prose>{'One answer, the 45-euro meal allowance, traced from the page it came from. Read the drawing downwards first.'}</Prose>

      <LineageMapFigure />

      <Prose>{'Each level of the drawing is a separate object with its own identifier, and each identifier answers a different question.'}</Prose>

      <Prose>{'The '}<strong>{'document id'}</strong>{', '}<C>{'policies/travel'}</C>{', names the page as the organisation thinks of it, across all its edits: it is what an editor updates and what a deletion removes. It must stay the same when the text changes, and must not depend on anything that changes for other reasons, such as a display title. Here it is a path in the document store; systems that move files around use the store’s own permanent id instead, because a renamed path would look like one deletion and one new page.'}</Prose>

      <Prose>{'The '}<strong>{'version id'}</strong>{' names one exact text of that page. Here it is the first ten hex digits of the SHA‑256 hash of the normalised text, '}<C>{'99336647f6'}</C>{'. Equal texts give equal hashes and any edit gives a different one, the property Scientific File Formats used for published files. Because the id is computed from the content, two machines that ingest the same page agree on its version without coordinating.'}</Prose>

      <Prose>{'A '}<strong>{'chunk'}</strong>{' is one section of one version, and it records its '}<strong>{'span'}</strong>{': the character positions where its text starts and ends in that version. The Meals chunk covers characters 307 to 399 of version 99336647f6. Its '}<strong>{'chunk key'}</strong>{' is a hash of its document id, heading and words, so it names the passage rather than its position; section 4 shows why that matters.'}</Prose>

      <Prose>{'An '}<strong>{'index entry'}</strong>{' is what the retriever searches: the chunk’s vector plus a copy of its document id, version id, span, heading and access list. The copy is deliberate. At query time the retriever cannot afford to look each candidate up in the document store, so everything a filter or a citation needs travels with the vector. The price is that every copy must be updated when its source changes, which is what most of this lesson is about.'}</Prose>

      <Prose>{'The answer cites the entry, and the citation stores the chunk key, version id and span, not just a page name. Following the dashed line back up, a checker can open version 99336647f6, cut characters 307 to 399, and compare them with the quote: the same words that were placed in the prompt. W3C’s provenance model (PROV) names these relations in general terms: an '}<em>{'entity'}</em>{' such as a page version is generated by an '}<em>{'activity'}</em>{' such as an edit, and a chunk '}<em>{'was derived from'}</em>{' the version it was cut from. You do not need PROV’s vocabulary to build this; you need every arrow in the drawing to be stored.'}</Prose>

      <Prose>{'Here is the store that keeps those records. It is imported by every other programme; its parts are explained where they are used.'}</Prose>

      <Program file="lineage_store.py" />

      <Prose>{'Two structures do the bookkeeping. '}<C>{'current'}</C>{' maps each document id to its current version, access list and chunk keys; '}<C>{'entries'}</C>{' maps each chunk key to its searchable entry. '}<C>{'texts'}</C>{' keeps the normalised text of every version ever ingested, and '}<C>{'log'}</C>{' records one row per event, so old citations can still be resolved after their version is gone from the index.'}</Prose>
    </section>

    <section>
      <H2>{'3. What counts as a new version'}</H2>

      <Prose>{'A version id is only useful if it changes when the content changes and only then. Raw bytes are too sensitive. On 15 October an editor re-saved the expense page; the words are the same, but every line now ends with a carriage return and line feed, and two lines gained trailing spaces. Hashing the raw bytes would call that a new version, re-embed all three sections and invalidate every cached answer that cites them. So the store hashes a normalised text:'}</Prose>

      <MathBlock label="Version id">{'v=H\\big(\\mathrm{norm}(\\text{text})\\big),'}</MathBlock>

      <Prose>{'where H is SHA‑256 cut to ten hex digits and '}<C>{'normalise'}</C>{' converts the text to Unicode NFC form, turns every line ending into a single line feed and strips trailing spaces. The chunk key is the same idea one level down. With d the document id, h the section heading, p the passage and ‖ meaning “joined with a separator”,'}</Prose>

      <MathBlock label="Chunk key">{'\\kappa=H(d\\,\\|\\,h\\,\\|\\,p).'}</MathBlock>

      <Prose>{'Normalisation is a policy, and it must be written down, because it decides which edits are invisible. Collapsing all whitespace would also hide a change inside a code sample or a table; lower-casing would hide a change from “may” to “May”, the month. Keep it to differences that cannot change meaning for your documents. Ten hex digits are 40 bits, enough for a handbook: among 1,000 versions the chance that two share an id is about 1 in 2 million. Among a million chunk keys it is about 1 in 3, so a large corpus should keep the full 64-digit hash.'}</Prose>

      <Prose>{'The store never overwrites a version. Each event appends a row to the log with its date, version and access list, and each version’s text stays available. That is the property Datasheets for Datasets asks dataset creators to document: whether the dataset will be updated, how consumers will learn of it, and whether older versions will continue to be available. An index is a dataset with a very short release cycle.'}</Prose>
    </section>

    <section>
      <H2>{'4. Chunking without losing the thread'}</H2>

      <Prose>{'The RAG lesson chose chunk sizes by measuring split evidence and recall ('}<a href={lesson('retrieval-augmented-generation-rag', '3-chunking-the-unit-of-retrieval')}>{'its section 3'}</a>{'). This lesson keeps its result, one chunk per section, and adds two requirements: a chunk must not cross a boundary that matters, and it must be possible to say exactly where it came from.'}</Prose>

      <Prose>{'Boundaries matter for lineage as well as recall. A chunk that runs from the end of one page into the next has two documents and possibly two access lists; a chunk that spans two sections changes whenever either does. Cutting at headings inside one page avoids both. The '}<C>{'sections'}</C>{' function finds each “## ” heading, takes the text up to the next heading, and records the start and end character of the passage in the normalised version, so the span can be cut back out later.'}</Prose>

      <Prose>{'The key decides what happens at the next update. If chunks were numbered by position, travel#0, travel#1 and so on, inserting a section near the top would shift every later number: unchanged text would get a new id, and a citation to travel#2 would silently point at a different section. A content key does not move. Here are the two versions of the travel policy, section by section.'}</Prose>

      <VersionDiffFigure />

      <Prose>{'Compare each row across. Booking, Hotels and Approval have identical words in both versions, so their keys match and their vectors are reused; Approval’s span changed, so its entry gets the new version id and span, but nothing is embedded. Meals changed: the new passage has a new key and a new vector, and the old entry is deleted. Rail first is new. The update costs 2 embeddings instead of 5, and it leaves the index holding exactly the five passages of the current version.'}</Prose>

      <Prose>{'This is the '}<C>{'upsert'}</C>{' method of the store. Upsert means “update or insert”: if the document id is new, add it; if its version is unchanged, do nothing; otherwise compare chunk keys, embed only the passages that are new, rewrite metadata on the ones that stayed, and delete the ones that disappeared. The next programme runs the handbook’s three snapshots through it.'}</Prose>

      <Program file="ingest_and_update.py" />
      <Output file="ingest_and_update.py.stdout.txt" />

      <Prose>{'The first sync embeds all 25 sections of the ten pages. On 15 October only the travel policy has a new version, and the expense page is reported unchanged even though its bytes differ. On 20 October the store lists nine documents: the on-call rota’s access list changed without any change to its text, so its three entries get new permissions and nothing is embedded, and the restructure draft is gone, so its two entries are removed. Over three syncs the store embedded 27 chunks for an index that ends with 24 entries.'}</Prose>
    </section>

    <section>
      <H2>{'5. Citations that can be checked later'}</H2>

      <Prose>{'On 1 September the programme cached three answers, each the first sentence of the best permitted chunk, with a citation holding chunk key, document id, version id and span. After each later sync it asks of every citation, in order: does the quote still equal the stored text of the cited version at that span? Does the document still exist? May this user still read it? Is the chunk key among the document’s current keys? Is the cited version the current one?'}</Prose>

      <Prose>{'The answers sort citations into six states. Four of them appear in the output above. Sam’s 45-euro answer is '}<strong>{'stale'}</strong>{' after 15 October: the Meals passage changed, and the current passage, which the regenerated answer quotes, says 60 euros for a full day and 30 for the day you leave or return. Dana’s hotel answer is still '}<strong>{'supported'}</strong>{': the document has a new version, but the Hotels passage is word for word the same, which the matching chunk key proves without re-reading anything. Priya’s restructure answer is '}<strong>{'current'}</strong>{' on 15 October and '}<strong>{'withdrawn'}</strong>{' on 20 October, when the draft was deleted. The other two states do not occur in this run. A citation becomes '}<strong>{'no longer permitted'}</strong>{' when the document’s access list stops including the user, and '}<strong>{'broken'}</strong>{' if the quote does not match its own version, which means the stored record itself is corrupt.'}</Prose>

      <Prose>{'The last line of the output matters for audits: the stale quote still verifies against version 99336647f6. Keeping old version texts lets you show what the assistant said and why, after the fact, which a citation that names only a page could never do.'}</Prose>

      <Prose>{'This check proves that a citation points at the text that was shown and that the text is still current. It does not prove that the text supports the sentence citing it. That is a different test, of meaning rather than identity, done with an entailment model or a language-model judge; '}<a href={lesson('retrieval-augmented-generation-rag', '7-generating-and-checking-the-answer')}>{'section 7 of the RAG lesson'}</a>{' measures it. A system needs both: a citation can be current and unsupported, or supported by a version that has since changed.'}</Prose>
    </section>

    <section>
      <H2>{'6. Updates, deletions and the listing problem'}</H2>

      <Prose>{'Deleting a file from the document store removes nothing from the index. The index holds copies, and nothing tells it that the source is gone unless the sync asks. There are two ways to ask. A '}<strong>{'full reconciliation'}</strong>{' lists every document id in the store and removes index entries whose document is not in the list; it is simple and catches everything, but its cost grows with the corpus. A '}<strong>{'change feed'}</strong>{' delivers create, update and delete events as they happen; it is cheap per event but loses a deletion forever if one event is dropped, so feeds are usually paired with an occasional full reconciliation. The store’s '}<C>{'sync'}</C>{' does a full reconciliation: after upserting every listed document, it deletes every document id that was not listed.'}</Prose>

      <Prose>{'The lab asks: after each snapshot, which index entries no longer match the document store, and what does each pipeline believe about the three cached citations? Each row is one document and each cell one index entry, coloured by the version it came from; the two menus under the drawing choose the snapshot and the pipeline.'}</Prose>

      <LineageSyncLab />

      <Prose>{'The lab opens after the 15 October sync with reconciliation by id: five travel cells, two of them outlined because they were embedded in this sync, and no dashed cells. Choose append only in the pipeline menu. That pipeline embeds a changed page again in full and never deletes, so the travel row now holds nine cells, and the four version-1 cells are stale. Its own search, in the output above, ranks the new 60-euro passage first at 0.731 and the old 45-euro passage second at 0.714: both reach the prompt, and which one the model quotes is a matter of luck. Now choose 20 October. Append only also leaves the restructure draft searchable and keeps the on-call rota’s old access list, because it compares only the text: nine wrong entries in all. Upsert without deletes handles the travel policy and the rota correctly but keeps the deleted draft, and its search answers Priya’s question from the draft with a score of 0.708. With reconciliation, her question’s best remaining chunk scores 0.155, an unrelated salary section, which is what should happen: there is no answer any more, and a generator told to answer only from its sources should say so.'}</Prose>

      <Prose>{'Look at the cached answers under each pipeline on 20 October. Under the two faulty pipelines the index still believes the withdrawn draft is current, so the citation check run against the index passes. The check is only as good as the index it reads, which is why the tests in section 9 compare the index with the document store itself.'}</Prose>

      <H3>{'Deleting inside the index'}</H3>

      <Prose>{'Removing an entry is easy in a Python dictionary and harder in a real vector index. Graph indexes such as HNSW link each vector to its neighbours, so most systems mark a deleted vector with a '}<strong>{'tombstone'}</strong>{', filter it out of results, and rebuild or compact later; '}<a href={lesson('embedding-models-vector-databases', '11-what-a-vector-database-adds-filters-updates-and-shards')}>{'Embedding Models & Vector Databases'}</a>{' runs this in FAISS. Two consequences matter for ingestion. A tombstoned vector is gone from results but still on disk until compaction, which matters when a deletion is a legal or privacy obligation rather than a tidy-up. And the same idea, applied to the source records, is a safety net: Google’s SRE book describes soft deletion, where deleted data is marked immediately and destroyed after a delay, as the primary defence against developer error. A deleted page can then be restored, with its versions and citations, if the deletion was a mistake.'}</Prose>

      <Prose>{'Some changes force a full rebuild: a new embedding model, a new chunking rule or a new normalisation policy changes every key or vector at once. Build the new index beside the old one, check it with the tests of section 9, and switch queries to it in one step, the same pattern as publishing a complete version by switching one pointer in '}<a href={topic('scientific-file-formats-schemas-reliable-data-i-o', '7-publish-a-complete-update')}>{'Scientific File Formats'}</a>{'. Record the model name, chunker and normalisation version with the index, so you can tell which rule built it.'}</Prose>
    </section>

    <section>
      <H2>{'7. Permission-aware retrieval'}</H2>

      <Prose>{'Each document has an access list: the groups whose members may read it. Each user belongs to groups. A chunk is readable by a user when its access list and the user’s groups share at least one group. The question is where in the answering lane that check runs.'}</Prose>

      <FilterPlacementFigure />

      <Prose>{'Go through the three positions. At A, the filter runs before ranking: the search considers only readable chunks, so its top k are the k best readable ones. At B, the search ranks everything and drops unreadable chunks from its top k afterwards. At C, nothing is filtered until the answer exists. Position C is not a filter at all: the model has already read the forbidden text, and its answer may paraphrase it without quoting it, so no check on the output can find it. The lab compares A, B and no filter on the handbook’s real similarity scores.'}</Prose>

      <Prose>{'The lab asks: for one user and one question, which chunks does each placement return, and what does it cost? The bars are the chunks ranked by cosine to the question; striped bars are chunks the user may not read, and a white outline marks the chunks returned. The question menu, user, filter and k are under the ranking.'}</Prose>

      <PermissionFilterLab />

      <Prose>{'The lab opens on Dana’s security question with B and k = 3. The three best chunks are all from the engineering runbook, so the filter after the top three removes all of them and returns nothing: B never leaks, but it can leave the prompt empty when the user’s readable chunks rank just below the cut-off. Switch to no filter and the three runbook chunks are returned, the third answer of section 1. Switch to A and Dana gets three readable chunks; none answers her question, which is correct, because no page she may read does. Choose Priya and the same question: she is not in the engineering group either. Then try the salary question for Sam at every k.'}</Prose>

      <Program file="permission_filter.py" />
      <Output file="permission_filter.py.stdout.txt" />

      <Prose>{'Over all three users, ten questions and three slots each, filtering first fills all 90 slots with readable chunks. Filtering after the top three fills only 60 and leaves 30 empty. No filter fills all 90, and 30 of them are chunks the user may not read. A common repair for B is to over-fetch: retrieve far more than k and filter afterwards. It narrows the gap but does not close it, because a user who may read a small share of the corpus needs a correspondingly deep fetch, and the forbidden chunks still pass through the ranking code. Vector databases implement A efficiently with filters applied during the index search; Qdrant’s article on filtering states B’s problem plainly, that when many top results fail the filter you get fewer results than you asked for.'}</Prose>

      <Prose>{'Three further points decide whether A is actually safe.'}</Prose>

      <Prose>{'The groups must come from a trusted place. Microsoft’s documentation for Azure AI Search describes this kind of security filter as matching a string, with no authentication behind it: the application must authenticate the user, obtain trusted group values and apply the filter to every query. A group list taken from the request, or from text inside a document, is not an access decision.'}</Prose>

      <Prose>{'A permission change is an update. The end of the output shows Dana asking about on-call pay. On 15 October the rota is engineering-only, and her best readable chunk is an unrelated section about invoices at 0.313; after the 20 October sync, which only rewrote the rota’s access list, she gets the pay section at 0.612. Between the change in the store and the next sync, the index applies the old list, in both directions: a revoked user can still read, a newly added one cannot. Revocations are the dangerous direction and often justify syncing permissions faster than content.'}</Prose>

      <Prose>{'Anything shared across users must be keyed by what they may read. An answer cache keyed by question text alone would hand Priya’s answer about the restructure draft to the next person who asks the same words. Key cached answers, and cached retrieval results, by the user’s permission set or a hash of it. Even scores can carry information: Azure’s documentation notes that a security filter does not change the term statistics BM25 uses, so documents a user cannot see still influence how the visible ones are scored. That is a small leak for most corpora and a real one for some; separate indexes per tenant remove it. OWASP’s 2025 list of risks for language-model applications puts this whole family under vector and embedding weaknesses, recommending permission-aware vector stores and warning of context leakage between users in shared vector databases.'}</Prose>
    </section>

    <section>
      <H2>{'8. Three kinds of freshness'}</H2>

      <Prose>{'“Is the answer fresh?” hides three different questions, each with its own clock.'}</Prose>

      <Prose><strong>{'Document freshness'}</strong>{': does the page say what is true now? Kestrel agreed the new allowance at hour 4 of 15 October, and the page was edited at hour 10. For those six hours every system downstream was faithfully serving a page that was out of date. No index or cache setting can fix this; review dates, named owners and expiry dates on pages can.'}</Prose>

      <Prose><strong>{'Index freshness'}</strong>{': does the index hold the current version of every page? The index catches up at its next sync, so with a sync every S hours a change can wait up to S hours, plus the time the sync itself takes. Search engines add a second, shorter clock inside the index: Elasticsearch documents that changes become searchable at the next refresh, by default every second for an index that has received a search recently.'}</Prose>

      <Prose><strong>{'Cache freshness'}</strong>{': is a cached answer still the answer the current index would give? HTTP caching, in RFC 9111, defines a response as fresh while its age has not exceeded its freshness lifetime; an answer cache with a time to live (TTL) of T hours works the same way. Age-based freshness knows nothing about content: a cached answer stays “fresh” for its whole TTL even if the page it cites changed a minute after it was built.'}</Prose>

      <Prose>{'The lab asks: for the meal-allowance question, asked once an hour for four days, when does each layer catch up and how many stale answers are served? The three lanes are the page, the index and the answers served; white tick marks just above the last lane show when the cached answer was rebuilt. The sliders set the sync interval and the TTL, and the choice decides whether the cache also drops an answer when a version it cites changes.'}</Prose>

      <FreshnessClocksLab />

      <Prose>{'The lab opens with a sync every 6 hours and a 24-hour TTL. The index syncs at hour 12, two hours after the edit. The cached answer was built at hour 0 and is rebuilt at hour 24, so it serves the 45-euro version until then: 14 stale hours after the edit, of which only 2 are the index’s fault. Switch the cache to also drop an answer when its cited version changes, and the stale hours fall to 2. Now set the TTL to 0, no cache at all: the same 2 hours. Then raise the sync interval to 24: whatever the cache does, the answer cannot be newer than the index.'}</Prose>

      <Prose>{'Written as a bound, with the page edited at time '}<InlineMath>{'t_E'}</InlineMath>{', the index updated at '}<InlineMath>{'t_I'}</InlineMath>{' and a sync every S hours, and neglecting the time the sync itself takes, the index lag is'}</Prose>

      <MathBlock label="Index lag">{'0\\le t_I-t_E\\le S.'}</MathBlock>

      <Prose>{'A cache that expires by age only is rebuilt at its first expiry at or after '}<InlineMath>{'t_I'}</InlineMath>{', so it can add up to a whole TTL on top. Writing w for the stale window, the time from the edit until the last stale answer is replaced,'}</Prose>

      <MathBlock label="Stale window with an age-only cache">{'w\\le S+T.'}</MathBlock>

      <Prose>{'Dropping cached answers when a cited version changes removes the T term; the stale window is then the index lag alone. That is the reason the citation records version ids: a cache can store, for each answer, the versions it depends on, and the sync can evict every answer that depends on a version it just replaced. The bound covers edits to pages an answer cites. A newly added page, or one newly shared with the user, cannot evict anything, because no cached answer cites it yet; if it would change the answer, only the TTL or a broader rule (such as evicting answers to questions that the new page ranks highly for) replaces the old reply. The programme simulates the same hour-by-hour process for a grid of settings.'}</Prose>

      <Program file="freshness_clocks.py" />
      <Output file="freshness_clocks.py.stdout.txt" />

      <Prose>{'Every row with invalidation has the same stale hours as the row without a cache, and every row with a 48-hour TTL and no invalidation is stale until hour 47, whatever the sync interval: the cache, not the index, sets the delay. The “after decision” column adds the six hours of document lag to every row. The model has one change, one question and one request an hour; real traffic is uneven, and an answer is rebuilt only when someone asks after it expires, which can stretch the window further. The bounds hold either way.'}</Prose>
    </section>

    <section>
      <H2>{'9. An auditable retrieval fixture'}</H2>

      <Prose>{'Everything so far can be turned into checks that run after every sync. Software testing calls the input of such checks a '}<strong>{'fixture'}</strong>{': a small, fixed set of data whose correct results are known in advance. Here it is a handful of documents, users and questions, and a sequence of snapshots that exercises each kind of change. The handbook is such a fixture. Its three snapshots contain an edit, a whitespace-only change, a permission change and a deletion, and its users include one who may read almost nothing. Five invariants, each compared with the document store rather than with the index’s own records, because a check that reads the index can only confirm what the index already believes:'}</Prose>

      <Program file="audit_fixture.py" />

      <Prose>{'The first invariant says the set of searchable chunk keys equals the set computed from the current versions of the listed documents, which catches stale passages and missing ones. The second catches entries from deleted documents, the third entries whose access list differs from their document’s, and the fourth runs every question for every user at k up to 5 and fails if any result is not a current passage of a listed document that the user may read according to the store. The fifth applies the same test to every citation left in the answer cache. Each pipeline maintains its cache with its own citation check, which reads its own index; the audit then judges what is left against the store. The programme runs the checks on the correct pipeline and on three faulty ones, each with exactly one defect.'}</Prose>

      <Output file="audit_fixture.py.stdout.txt" />

      <Prose>{'Read the table by row. The permission defects each fail one invariant. The pipeline without a permission filter fails invariant 4 only. The permissions-at-first-ingest pipeline skips unchanged texts, so the rota keeps its old access list and invariant 3 fails; on this fixture the change grants access, so the defect refuses Dana rather than leaking, and invariant 4, which looks for leaks, passes. The same bug on a revocation would leak and fail 4 as well. The delete-blind pipeline fails four invariants, because one missing deletion has four visible consequences: the draft’s entries are not current versions (1) and belong to a deleted document (2), Priya’s search still returns them (4), and her cached answer citing the draft survives (5), since the pipeline’s own citation check, reading its own index, believes the draft is current. Only the audit against the store catches that last one. A useful suite does not need one failure per defect; it needs every defect to fail something, and the failures to point at the cause. A fixture is only as good as its events: if no snapshot deleted a document, the delete-blind pipeline would pass everything. When a real failure is reported, add the event that caused it to the fixture, so it stays fixed. The SRE book’s advice for validation pipelines applies: check the invariants whose failure would really hurt users, and run the checks outside the system being checked.'}</Prose>
    </section>

    <section>
      <H2>{'10. The same work with libraries'}</H2>

      <Prose>{'LangChain’s indexing API does the record keeping of section 4 for any vector store: a record manager remembers a hash of each chunk with the source it came from and when it was written, and '}<C>{'index()'}</C>{' adds new hashes, skips known ones and, depending on its cleanup mode, deletes old ones. FAISS is used here for the two index operations the scratch store does with dictionaries: deleting by id and searching only permitted ids.'}</Prose>

      <Program file="library_bridge.py" />
      <Output file="library_bridge.py.stdout.txt" />

      <Prose>{'Map the output onto the scratch store. On 15 October both cleanup modes add the 2 new travel chunks, skip the 24 unchanged ones and delete the old Meals chunk, as the scratch upsert did. On 20 October they differ from the scratch store in two ways. First, LangChain hashes a chunk’s content and metadata together, so the rota’s new access list makes its three chunks new records: 3 embedded and 3 deleted, where the scratch store rewrote metadata and embedded nothing. Second, '}<C>{'cleanup="incremental"'}</C>{' only cleans up sources that appear in the current batch, so the deleted draft’s 2 records stay; '}<C>{'cleanup="full"'}</C>{' treats the batch as the complete listing and deletes every record not written during this run, 5 in all. That is the listing problem of section 6 in the library’s own terms: incremental mode suits a change feed, full mode a complete listing.'}</Prose>

      <Prose>{'Full mode decides what to delete by comparing write times with the time the run started, and the programme sleeps 0.1 s between runs for that reason. Without the pause, on the Windows machine that ran it, a run starting within one 15.6 ms tick of Python’s wall clock after the previous run finished found nothing written “before” it and deleted nothing. It is a third clock to keep in mind: a record manager backed by a database uses the database’s time, not the client’s. The programme also passes '}<C>{'key_encoder="sha256"'}</C>{'; the default is SHA-1, which the library itself warns is not collision-resistant.'}</Prose>

      <Prose>{'In FAISS, an '}<C>{'IndexIDMap2'}</C>{' lets each vector carry your own integer id, '}<C>{'remove_ids'}</C>{' deletes by id (here the rota’s three vectors), and a search whose '}<C>{'SearchParameters'}</C>{' carries an '}<C>{'IDSelectorBatch'}</C>{' in its '}<C>{'sel'}</C>{' field considers only the ids in the selector. Built from each user’s readable ids, it returns the same top three as the scratch filter-first search in all 30 user-question pairs. FAISS knows nothing about users; the mapping from groups to ids, and keeping it current, remain the ingestion system’s job.'}</Prose>
    </section>

    <section>
      <H2>{'11. Diagnosing a wrong answer by its lineage'}</H2>

      <Prose>{'When a user reports a wrong answer with a citation, the stored lineage turns the report into a short sequence of lookups. Does the quote match its cited version at its span? If not, the record is corrupt. Is the cited version the store’s current one, or is the chunk key still among its current keys? If neither, the answer is stale: compare when the cache entry was built with when the index got the new version to see which clock was late. Is the document still listed, and may this user read it? If the passage is current and permitted, does it actually support the sentence? Only then is it a question of retrieval or generation quality, and the RAG lesson’s stage-by-stage diagnosis takes over.'}</Prose>

      <div className="rgi-failures">
        <Table label="Ingestion failure modes" headers={['Failure', 'What you see', 'How to detect it', 'What helps']} rows={FAILURES} />
      </div>
    </section>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <H2>{'12. Practice'}</H2>

      <Prose>{'Each task uses a new setting. Attempt it before opening the hint, and the hint before the solution.'}</Prose>

      <section className="rgi-practice" data-lesson-exercise>
        <H3>{'1. A leaflet gains a section at the top'}</H3>
        <Prose>{'A hospital’s visiting-hours leaflet has four sections: Overview, Wards, Children, Parking. The new version inserts a section “Face masks” before Overview and changes the Parking text; the other three sections are word for word the same. Pipeline P names chunks by position (leaflet#0, leaflet#1, …) and re-embeds a chunk whenever the text under its id changes. Pipeline Q uses content keys as in this lesson. For each pipeline: how many chunks are embedded for the update, how many entries are deleted, and what happens to an old answer whose citation says “leaflet#2”?'}</Prose>
        <details><summary>Hint</summary><Prose>{'Write out which text sits under each position before and after. Under content keys, a key survives exactly when its doc id, heading and words are unchanged.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Before: #0 Overview, #1 Wards, #2 Children, #3 Parking. After: #0 Face masks, #1 Overview, #2 Wards, #3 Children, #4 Parking (changed). Under P every position’s text differs, so all 5 chunks are embedded, and no id disappears, so 0 entries are deleted, although every vector was replaced. The old citation “leaflet#2” now resolves to Wards instead of Children: it points at real text, so a check that only asks whether the id exists passes, and the citation is silently wrong. Under Q, Overview, Wards and Children keep their keys and vectors; Face masks and the new Parking are embedded (2), and the old Parking entry is deleted (1). An old citation to Children still names the Children passage, and the citation check reports it supported by the new version.'}</Prose></details>
      </section>

      <section className="rgi-practice" data-lesson-exercise>
        <H3>{'2. A paralegal and a filter after the top four'}</H3>
        <Prose>{'A law firm’s search ranks ten clauses for a paralegal’s question. Whether she may read each, from rank 1 to 10, is: no, yes, no, no, yes, no, yes, no, no, yes. The prompt takes k = 4 clauses. Which ranks does filtering first return, and which does filtering after the top four return? How many results must be fetched before filtering to fill all four slots here? If she may read about 15% of the firm’s clauses, roughly how deep must an over-fetching search go on average, and why is filtering first still preferable?'}</Prose>
        <details><summary>Hint</summary><Prose>{'Filtering first takes the first four readable ranks. Filtering after keeps only the readable ones among ranks 1 to 4. If a share p of chunks is readable and readability is unrelated to rank, k readable results need about k/p candidates.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Filtering first returns ranks 2, 5, 7 and 10. Filtering after the top four returns rank 2 only, leaving three slots empty. To fill four slots by fetching and then filtering, the search must fetch down to rank 10, the fourth readable one. At 15% readable, four readable results need about 4 / 0.15 ≈ 27 candidates on average, and many more for an unlucky query, because readability is not spread evenly: her readable clauses may all rank low for a question about matters she is not assigned to. Filtering first returns the four best readable clauses directly, never passes forbidden clauses through the ranking code, and does not depend on guessing a fetch depth.'}</Prose></details>
      </section>

      <section className="rgi-practice" data-lesson-exercise>
        <H3>{'3. Baggage rules at an airline'}</H3>
        <Prose>{'An airline’s help assistant refreshes its index every 15 minutes, at :00, :15, :30 and :45. The cabin-baggage page is edited at 09:07. Cached answers live for 40 minutes and are rebuilt by the first request after they expire; the question is asked every minute, and its cached answer was built at 08:52. From which minute does the index hold the new page? Until which minute are stale answers served with age-only expiry, and how many stale minutes is that after the edit? How many with invalidation when a cited version changes? What is the worst case for each policy over all edit times?'}</Prose>
        <details><summary>Hint</summary><Prose>{'The index catches up at the first refresh at or after the edit. With age-only expiry the answer is rebuilt at 08:52 + 40 min, then every 40 minutes; find the first rebuild at or after the index update.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'The index holds the new page from 09:15. The cached answer is rebuilt at 09:32, after the index update, so with age-only expiry the old answer is served from 09:07 to 09:31: 25 stale minutes, 8 of them the index’s and 17 the cache’s. With invalidation the 09:15 refresh evicts the answer and the 09:15 request rebuilds it, so 8 stale minutes, 09:07 to 09:14. Worst cases: the index lag is at most 15 minutes (an edit just after a refresh), so invalidation gives at most 15; age-only expiry can add up to a whole TTL, at most 15 + 40 = 55 minutes. If the policy behind the page changed earlier than 09:07, that document lag comes on top and no setting here removes it.'}</Prose></details>
      </section>

      <section className="rgi-practice" data-lesson-exercise>
        <H3>{'4. Diagnose a refund answer'}</H3>
        <Prose>{'A shop’s assistant tells a customer “Refunds are issued within 14 days [Refunds › Timing]”, and the refunds page now says 10 days. The logs show: the citation stores chunk key 7c1e…, version a41f… and span 212–268; the stored text of version a41f… at that span is the quoted sentence; the refunds page’s current version is d09b…, whose keys do not include 7c1e…; the index has held d09b… since yesterday’s sync; the answer was cached four days ago with a TTL of seven days, and the cache does not record cited versions. Which state is the citation in, which clock was late, and what two changes would you make?'}</Prose>
        <details><summary>Hint</summary><Prose>{'Walk the checks of section 11 in order: quote against its version, document listed and readable, key among current keys, version current.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'The quote matches its cited version, so the record is intact. The page exists; the key 7c1e… is not among the current keys, so the passage changed: the citation is stale. The index has been current since yesterday, so the index clock was not late; the cache clock was, because an age-only TTL of seven days keeps serving the four-day-old answer. Changes: store the cited version ids with each cached answer and evict answers when the sync replaces a version they cite, which removes the TTL term from the stale window; and add this question and the refund update to the fixture as a case for the cached-citation invariant. Shortening the TTL alone would also help, at the cost of rebuilding answers that did not change.'}</Prose></details>
      </section>

      <section className="rgi-practice" data-lesson-exercise>
        <H3>{'5. A fourth snapshot'}</H3>
        <Prose>{'Download the programmes and add a snapshot S3 dated 2026-11-02 to a copy of the handbook: the on-call rota is restricted to the engineering group again, and in the parental-leave page “A partner receives 8 weeks” becomes “A partner receives 10 weeks”; nothing else changes. After syncing S0 to S2, cache three answers with the extractive answerer of '}<C>{'ingest_and_update.py'}</C>{': q4 for Priya, q5 for Sam and q7 for Dana. Then sync S3. Success criteria: you can predict, then reproduce, the sync report for S3 (which documents change, how many chunks are embedded), the number of index entries afterwards, and the status of each cached citation.'}</Prose>
        <details><summary>Hint</summary><Prose>{'Build S3 by deep-copying the documents of the last snapshot and editing two of them; pass it to the same '}<C>{'sync'}</C>{'. A permission change embeds nothing. The parental-leave page has two sections; only one of them changes. For each cached citation, ask whether its user still shares a group with the page.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'A run with Python 3.12.8 and the lesson’s files reports for S3: engineering/on-call-rota “permissions changed, 0 embedded” and hr/parental-leave “new version, 1 embedded, 1 reused”, so 1 chunk is embedded and the index still holds 24 entries. Before S3 the three answers come from salary-bands › Bands, parental-leave › How much leave and on-call-rota › Pay. After S3, Priya’s citation is current: the salary page did not change. Sam’s is stale: the How much leave passage changed, so its key is no longer among the page’s keys, while the Applying section kept its key and vector. Dana’s is no longer permitted: contractors were removed from the rota’s access list and she shares no other group with it. Asked again, Sam gets the passage with 10 weeks, and Dana gets an unrelated readable section, as on 15 October. Note that the permission change and the text change are separate events with separate costs: one rewrote metadata on three entries, the other embedded one chunk.'}</Prose></details>
      </section>

      <section className="rgi-practice" data-lesson-exercise>
        <H3>{'6. Review a design for a shared support assistant'}</H3>
        <Prose>{'A software company sells a support assistant to many customer companies (tenants). The draft design keeps all tenants’ documents in one vector index, retrieves the top 8 chunks, and removes other tenants’ chunks in the prompt builder. The index is rebuilt from scratch every night, in place. Answers are cached for 12 hours, keyed by the question text. Citations store the document’s URL. List the problems in order of risk and a fix for each.'}</Prose>
        <details><summary>Hint</summary><Prose>{'Go through the filter placement of section 7, the cache key, the three clocks of section 8, deletion, rebuilds and what a citation must store.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'1. The cache key is the question text, so a cached answer built from tenant X’s documents is served to tenant Y asking the same words: a cross-tenant leak. Key the cache by tenant and permission set. 2. Filtering in the prompt builder is position B: forbidden chunks pass through ranking, a bug in the builder leaks them, and tenants with few documents get empty slots. Filter during the search on a trusted tenant id, or keep a separate index per tenant, which also stops other tenants’ documents from influencing scores. 3. A nightly rebuild means index lag up to 24 hours, and a deleted or revoked document stays searchable that long. Sync changes and deletions as they happen and reconcile against a full listing on a schedule. 4. Rebuilding in place serves a half-built index during the rebuild: build beside it, run the fixture, then switch. 5. The 12-hour TTL adds up to 12 hours after the index catches up: record cited versions and evict on change. 6. A URL cannot show which version was quoted: store chunk key, version id and span. 7. There is no fixture: add per-tenant users, a deletion, a revocation and an edit, and the five invariants.'}</Prose></details>
      </section>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="further-learning">
      <H2>{'Further learning'}</H2>
      <ul>
        <li><a href="https://reference.langchain.com/python/langchain_core/indexing/api/index">{'LangChain, the indexing API reference for index()'}</a>{'. The cleanup modes, source ids and hashing options of section 10, in the library’s own words; read it with '}<C>{'library_bridge.py'}</C>{' open and try '}<C>{'scoped_full'}</C>{', which the lesson does not run.'}</li>
        <li><a href="https://www.w3.org/TR/prov-primer/">{'W3C, PROV Model Primer'}</a>{'. A short, example-led introduction to entities, activities and derivations, the general vocabulary behind the lineage drawing of section 2. Useful when lineage must be exchanged between systems.'}</li>
        <li><a href="https://sre.google/sre-book/data-integrity/">{'Google, Site Reliability Engineering, chapter 26: Data Integrity'}</a>{'. Soft deletion, out-of-band validation and recovery, written for storage systems; the same thinking applies to an index and its sources. Read after section 9.'}</li>
        <li><a href="https://qdrant.tech/articles/vector-search-filtering/">{'Qdrant, A Complete Guide to Filtering in Vector Search'}</a>{'. How a vector database filters during the search rather than after it, and why strict filters are hard for graph indexes. A product article; read with Embedding Models & Vector Databases, section 11.'}</li>
        <li><a href="https://arxiv.org/abs/1803.09010">{'Gebru et al., Datasheets for Datasets'}</a>{' (CACM 2021). The maintenance questions (updates, deletions, older versions, retention) are a good checklist for documenting a retrieval corpus.'}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="references">
      <H2>{'Technical references'}</H2>
      <Prose>{'Pages were read on 17 December 2026 unless a version is named.'}</Prose>
      <ul>
        <li>{'LangChain, '}<C>{'langchain_core.indexing.api.index'}</C>{' docstring and source, langchain-core 1.2.14 as installed ('}<a href="https://reference.langchain.com/python/langchain_core/indexing/api/index">{'API reference'}</a>{'): cleanup modes None, incremental, full and '}<C>{'scoped_full'}</C>{'; '}<C>{'source_id_key'}</C>{'; '}<C>{'key_encoder'}</C>{' hashing content and metadata; full cleanup lists records updated before the run’s start time (section 10).'}</li>
        <li>{'FAISS wiki, '}<a href="https://github.com/facebookresearch/faiss/wiki/Special-operations-on-indexes">{'Special operations on indexes'}</a>{' ('}<C>{'remove_ids'}</C>{', ids kept by '}<C>{'IndexIDMap2'}</C>{') and '}<a href="https://github.com/facebookresearch/faiss/wiki/Setting-search-parameters-for-one-query">{'Setting search parameters for one query'}</a>{' ('}<C>{'IDSelector'}</C>{' through '}<C>{'SearchParameters.sel'}</C>{'); faiss-cpu 1.15.0 was run (section 10).'}</li>
        <li>{'W3C, '}<a href="https://www.w3.org/TR/prov-dm/">{'PROV-DM: The PROV Data Model'}</a>{', 2013: entity, activity, generation and derivation (section 2).'}</li>
        <li>{'Gebru et al., '}<a href="https://arxiv.org/abs/1803.09010">{'Datasheets for Datasets'}</a>{', arXiv v8 (Communications of the ACM, December 2021), Maintenance questions on updates, communication of updates, older versions and retention limits (section 3).'}</li>
        <li>{'Beyer et al. (eds.), '}<a href="https://sre.google/sre-book/data-integrity/">{'Site Reliability Engineering, chapter 26: Data Integrity'}</a>{': soft deletion as the primary defence against developer error; out-of-band validation of invariants that would harm users (sections 6 and 9).'}</li>
        <li>{'Microsoft Learn, '}<a href="https://learn.microsoft.com/en-us/azure/search/search-security-trimming-for-azure-search">{'Security filter pattern (Azure AI Search)'}</a>{', updated 26 November 2026: group ids in a filterable field, '}<C>{'search.in'}</C>{' filters, the application’s responsibility for authentication and trusted group values, and filters not changing BM25 statistics (section 7).'}</li>
        <li>{'OWASP GenAI Security Project, '}<a href="https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/">{'LLM08:2025 Vector and Embedding Weaknesses'}</a>{': unauthorised access, cross-context leaks in multi-tenant vector databases, permission-aware vector stores (section 7).'}</li>
        <li>{'Qdrant, '}<a href="https://qdrant.tech/articles/vector-search-filtering/">{'A Complete Guide to Filtering in Vector Search'}</a>{': post-filtering returns fewer results than requested (section 7).'}</li>
        <li>{'Fielding, Nottingham and Reschke, '}<a href="https://www.rfc-editor.org/rfc/rfc9111.html">{'RFC 9111: HTTP Caching'}</a>{', 2022, section 4.2: fresh and stale responses, age and freshness lifetime (section 8).'}</li>
        <li>{'Elastic, '}<a href="https://www.elastic.co/docs/manage-data/data-store/near-real-time-search">{'Near real-time search'}</a>{': refresh makes changes searchable, by default every second on indices searched in the last 30 seconds (section 8).'}</li>
        <li><a href="https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2">{'sentence-transformers/all-MiniLM-L6-v2'}</a>{' model card: 384-dimensional embeddings, Apache-2.0; the locally cached copy was used, with no download.'}</li>
      </ul>
      <Prose>{'Runnable files: '}<a href={CODE + 'README.md'} download>{'README.md'}</a>{' explains how to run them and '}<a href={CODE + 'data-provenance.md'} download>{'data-provenance.md'}</a>{' describes the handbook and its snapshots, which are in '}<C>{'kestrel_source.json'}</C>{'. Each '}<C>{'.stdout.txt'}</C>{' file is the saved output of a run with Python 3.12.8 on a laptop CPU.'}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="readiness">
      <H2>{'Ready to continue'}</H2>
      <Prose>{'In brief: an index holds copies, and every copy needs a record of where it came from. A stable document id, a version id hashed from normalised text, chunk keys hashed from each passage and a character span let a sync embed only what changed and let a citation be checked against the exact text that was shown. Deletions reach the index only if the sync compares the store’s full listing, or receives every delete event. Permission checks belong before ranking, with trusted group ids, and permission changes are updates. Document, index and cache freshness are separate clocks; caches keyed by cited versions remove the cache’s share of staleness. A small fixture with an edit, a permission change and a deletion, checked against the store itself, keeps all of this true.'}</Prose>
      <Prose>{'You are ready to move on if you can, without the page: draw the lineage from a page to a cited answer and name each identifier; say which chunks an edit re-embeds; give the state of a cached citation after an update, a deletion or a permission change; explain what filtering after the top k loses and what filtering the answer cannot do; bound the stale window from a sync interval and a TTL; and write the invariants a fixture should check.'}</Prose>
      <Prose>{'This lesson closes the module’s section on language-model data and complete workflows; the route continues with the Reinforcement Learning module, which starts from Markov decision processes. If you have not yet read them, '}<a href={lesson('hybrid-search-dense-sparse-reranking')}>{'Hybrid Search'}</a>{' improves what is retrieved once the index is right, and '}<a href={lesson('graphrag-agentic-rag')}>{'GraphRAG & Agentic RAG'}</a>{' builds retrieval that reads several documents and follows links between them, where keeping lineage for every hop matters even more.'}</Prose>
    </section>
  </div>;
}

export default {
  title: 'RAG Corpus Ingestion, Citation Lineage & Freshness',
  slug: 'rag-corpus-ingestion-citation-lineage-freshness',
  readTime: '~55 min read + 60 min practice',
  content: RagIngestionLesson,
};
