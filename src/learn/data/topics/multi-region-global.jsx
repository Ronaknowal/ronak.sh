import { Prose, H2, H3 } from '../../components/content';
import { Math as InlineMath, MathBlock as SharedMathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { MrgGlobalMap, MrgFloorBars, MrgSteering, MrgResidencyMatrix, MrgRollout } from '../../components/lesson-labs/MultiRegionDrawings.jsx';
import { MrgTtftLab, MrgFailoverLab, MrgAvailabilityLab, MrgHeadroomLab } from '../../components/lesson-labs/MultiRegionLabs.jsx';
import { Table } from '../../components/lesson-labs/MultiRegionShared.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/multi-region.css';

const CODE = '/learn-code/multi-region/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={CODE + file} language={language} title={file} filename={file} />;
const Output = ({ file }) => <RemoteCodeBlock source={CODE + file} language="output" title={file} filename={file} />;
const MathBlock = ({ children, label }) => <div className="mrg-math" tabIndex={0} role="region" aria-label={label}><SharedMathBlock>{children}</SharedMathBlock></div>;
const lesson = (id, anchor = '') => `/learn/path/full-curriculum/${id}?module=large-language-models${anchor ? '#' + anchor : ''}`;
const Alias = ({ id }) => <span id={id} aria-hidden="true" />;

function MultiRegionLesson() {
  return <div className="lesson-flow mrg-flow">
    <section>
      <Prose>{"A chat assistant runs from one cloud region in Virginia. Its users in Germany wait a little longer than its users in New York for the first word of an answer; its users in Sydney wait noticeably longer, and nothing in the serving code can fix that, because the delay is the distance. Then a German bank signs up, and its contract says that its employees' prompts may be processed only inside the EU. Then, one evening, the Virginia region loses its GPU pool for two hours and every user everywhere sees errors. Each of these is a reason to run in more than one region, and each changes what the system has to do."}</Prose>

      <Prose opening="summary"><strong>{"You will learn to"}</strong>{" compute the latency floor that distance puts under time to first token and see which round trips an edge can remove; steer users to regions with GeoDNS or anycast and say how each behaves when a region fails; work out availability with several regions when failures are not independent; size the spare capacity that failover and spill-over need; route requests under data-residency rules that are kept even during a failure; decide which state can follow a request to another region; roll out model weights and versions region by region; and price traffic that crosses a region boundary."}</Prose>

      <Prose opening="prerequisites"><strong>{"Prerequisites:"}</strong>{" "}<a href={lesson('inference-system-architecture-end-to-end')}>{"Inference System Architecture"}</a>{" (the gateway, router and workers; TTFT; availability along a path); "}<a href={lesson('request-routing-load-balancing')}>{"Request Routing & Load Balancing"}</a>{" (choosing an instance inside one pool); "}<a href={lesson('autoscaling-gpu-resource-management')}>{"Autoscaling & GPU Resource Management"}</a>{" (capacity in tokens, headroom, slow replica start-up); "}<a href={lesson('caching-strategies-semantic-exact-kv-cache-sharing')}>{"Caching Strategies"}</a>{" and "}<a href={lesson('rate-limiting-quota-management-fairness')}>{"Rate Limiting"}</a>{" (state that lives beside the workers)."}</Prose>

      <Prose opening="route">{"Sections 1–2 draw the system and the time distance adds; sections 3–6 cover steering, failover, availability and spare capacity; sections 7–10 cover residency, state, model versions and the cost of crossing regions; section 11 brings the choices together. Each lab runs a small model in your browser; the same models are Python programmes on this page, which print the numbers quoted in the text."}</Prose>
    </section>

    <section>
      <Alias id="1-start-with-the-problem" />
      <Alias id="2-build-the-intuition" />
      <H2>{"1. One service, four regions, two planes"}</H2>

      <Prose>{"Four forces push a service out of one region. "}<strong>{"Latency"}</strong>{": users far from the region wait for the distance on every round trip. "}<strong>{"Residency"}</strong>{": some customers require their data to be processed in a named jurisdiction. "}<strong>{"Availability"}</strong>{": a whole region can fail, and a service in one region fails with it. "}<strong>{"Capacity"}</strong>{": one region may not have, or may not be able to get, as many GPUs as the service needs. What does a service built for all four look like? The drawing shows the one this lesson follows."}</Prose>

      <MrgGlobalMap />

      <ol className="mrg-steps">
        <li>{"The user's request reaches an edge location near Sydney, chosen by DNS or by anycast routing (section 3)."}</li>
        <li>{"The edge's router applies the tenant's residency rule: which regions may process this request at all (section 7)."}</li>
        <li>{"Among the allowed regions it drops those that are unhealthy or have no spare capacity (sections 4–6)."}</li>
        <li>{"It ranks the rest by measured round trip from the user's side and picks the nearest: Tokyo (section 2)."}</li>
        <li>{"Inside Tokyo the gateway admits the request and the router picks one worker, as in "}<a href={lesson('request-routing-load-balancing', '1-four-decisions-between-a-client-and-a-gpu')}>{"Request Routing"}</a>{"."}</li>
      </ol>

      <Prose>{"Read the drawing from the top. Users connect to "}<strong>{"edge locations"}</strong>{" close to them; an edge can end the user's TCP and TLS connections nearby and forward requests over the provider's network. Below them are four "}<strong>{"regions"}</strong>{", each a complete copy of the serving stack: a gateway, a pool of GPU workers and the KV caches those workers hold. Frankfurt and Amsterdam sit inside the dashed "}<strong>{"EU residency boundary"}</strong>{": requests from tenants whose contracts require EU processing may go to those two regions and nowhere else. Each region keeps its own colour in every drawing and lab that follows."}</Prose>

      <Prose>{"At the bottom is the "}<strong>{"control plane"}</strong>{": the systems that decide routing policy, track health, hold quotas and say which model version each region should serve. It sends configuration down to the regions; requests never pass through it. Everything that carries requests, from the edges to the workers, is the "}<strong>{"data plane"}</strong>{". AWS describes the same split for its own services: control planes are complex workflows with many dependencies, while data planes are kept simpler so that they fail less often. The practical rule is "}<strong>{"static stability"}</strong>{": a region should keep serving with the configuration it already has if the control plane disappears, and recovering from a failure should not depend on calling a control plane that may itself be impaired."}</Prose>

      <Prose>{"The five numbered steps are the order of decisions this lesson builds. The order matters: residency comes first because no amount of latency or capacity can make a forbidden region acceptable, and the choice inside a region comes last because it only makes sense once the region is fixed."}</Prose>
    </section>

    <section>
      <Alias id="3-make-the-idea-precise" />
      <H2>{"2. Distance puts a floor under time to first token"}</H2>

      <Prose>{"How much time does distance itself cost? Light in optical fibre travels at about 200,000 km/s, two thirds of its speed in vacuum, because glass slows it. A request and its answer must cover the distance there and back, so for two places a great-circle distance "}<InlineMath>{"d"}</InlineMath>{" apart no network can do better than"}</Prose>

      <MathBlock label="Round-trip floor in fibre">{"t_{\\min}=\\frac{2d}{v},"}</MathBlock>

      <Prose>{"where v, the speed of light in glass, is about 200,000 km/s. That is 1 ms of round trip for every 100 km of distance. Real paths are longer than the great circle, because cables follow coasts and seabeds and pass through exchange points, and each router adds a little queueing. Microsoft publishes the measured median round trips between its regions; the drawing sets seven of them against the floor."}</Prose>

      <MrgFloorBars />

      <Prose>{"Frankfurt to Virginia is 6,785 km, so the floor is 67.9 ms; the measured median is 94 ms, 1.39 times the floor. Most long pairs are 1.3 to 1.6 times their floor. Two stand out. Frankfurt–Amsterdam is close to 3 times its floor, because at 368 km the fixed costs of routers and data-centre networks matter more than the distance. Frankfurt–Tokyo is 2.5 times its floor: the great circle runs over Russia, while the traffic in this measurement takes a much longer route. The lesson's numbers use these measurements (the 30 days ending 30 July 2026) and city coordinates for the floor."}</Prose>

      <Prose>{"Time to first token is where users feel this. The "}<a href={lesson('inference-system-architecture-end-to-end', '2-time-one-request-ttft-and-tpot')}>{"architecture lesson"}</a>{" split TTFT into network, queueing and prefill time. The network part is a count of round trips, and the count depends on the connection. A client that opens a fresh connection first spends one round trip on the TCP handshake and one on the TLS 1.3 handshake, and then a third carrying the request out and the first token back. With a user's access round trip "}<InlineMath>{"a"}</InlineMath>{", a backbone round trip "}<InlineMath>{"b"}</InlineMath>{" to the serving region and server time "}<InlineMath>{"S"}</InlineMath>{" for queueing and prefill:"}</Prose>

      <MathBlock label="TTFT on a new direct connection">{"\\begin{aligned}&\\text{TTFT}_{\\text{direct}}\\\\&\\quad\\approx 3\\,(a+b)+S\\end{aligned}"}</MathBlock>

      <Prose>{"An edge near the user changes only the handshakes. The client's TCP and TLS connections end at the edge, one short access round trip away, and the edge already holds an open connection to the region. The request still has to travel to the region and the token back:"}</Prose>

      <MathBlock label="TTFT through a nearby edge">{"\\begin{aligned}&\\text{TTFT}_{\\text{edge}}\\\\&\\quad\\approx 2a+(a+b)\\\\&\\qquad+S\\end{aligned}"}</MathBlock>

      <Prose>{"And a client that already has an open connection pays one round trip: "}<InlineMath>{"(a+b)+S"}</InlineMath>{". No edge, protocol or private backbone removes the "}<InlineMath>{"b"}</InlineMath>{" in that last term. A provider's backbone can carry the traffic with less loss and jitter than the public internet, and over a better route than the internet would choose, but it cannot carry it faster than light in glass. Only serving from a nearer region shrinks "}<InlineMath>{"b"}</InlineMath>{"."}</Prose>

      <Prose>{"How do those terms compare for real places? In the lab, users near one city are served from one of the four regions. The access round trip is 20 ms and the server time 250 ms, both assumptions held fixed; the backbone round trip is the measured median."}</Prose>

      <MrgTtftLab />

      <Prose>{"At the default, users near Sydney served from Virginia wait 916 ms on a fresh connection, of which 666 ms is network: three round trips of 222 ms. Through an edge it is 512 ms, and on an open connection 472 ms. Choose Tokyo instead and all three fall, to 622, 414 and 374 ms, because the backbone round trip drops from 202 to 104 ms. Now choose users near Frankfurt and serve them from Frankfurt, then from Amsterdam: an 11 ms neighbour costs almost nothing, which is why a second region in the same area is a cheap place to fail over to. The other extreme is users near Tokyo served from Frankfurt or Amsterdam: over a second on a fresh connection."}</Prose>

      <Prose>{"Two caveats keep these numbers honest. TLS 1.3 can resume a session and send data in its first flight (0-RTT), and QUIC combines the transport and TLS handshakes, so a client may pay fewer than three round trips; the lab's three are the cost of a fresh TCP and TLS connection. And the server time is a stand-in: under load, queueing can dwarf every network term, as the "}<a href={lesson('inference-system-architecture-end-to-end', '3-load-turns-waiting-into-the-largest-term')}>{"architecture lesson's section 3"}</a>{" showed. The programme prints both parts of this section."}</Prose>

      <Program file="mr_common.py" />
      <Program file="latency_floor.py" />
      <Output file="latency_floor.py.stdout.txt" />
    </section>

    <section>
      <H2>{"3. Steering users to a region: GeoDNS and anycast"}</H2>

      <Prose>{"The user types one name, and the system must decide which region answers. There are two common mechanisms, and they put that decision in different places."}</Prose>

      <MrgSteering />

      <Prose>{"With "}<strong>{"GeoDNS"}</strong>{" (upper panel) the decision is made when the name is looked up. The client asks a recursive resolver, usually its ISP's or a public one; if the resolver has no fresh answer cached, it asks the service's authoritative DNS, which picks a region and returns that region's own address. The client then connects straight to the region. Amazon Route 53 offers several such policies. "}<strong>{"Latency-based"}</strong>{" records return the region with the lowest latency, using data AWS gathers over time between user networks and its regions, so the answer for one place can change from week to week. "}<strong>{"Geolocation"}</strong>{" records map the asker's location to a region by rule. "}<strong>{"Weighted"}</strong>{" records split answers by ratio, which is how traffic is shifted gradually. In each case the DNS server sees the resolver's address, not the user's, unless the resolver passes on part of the user's address in the EDNS client-subnet option; a user of a distant public resolver can be sent to a region that suits the resolver."}</Prose>

      <Prose>{"With "}<strong>{"anycast"}</strong>{" (lower panel) many edge locations announce the same IP address, and internet routing (BGP) delivers each client to one of them, normally a nearby one. The client always uses that one address. The decision about regions is made later, at the edge, request by request: the edge forwards to a healthy region and can change its choice at any moment. AWS Global Accelerator works this way: it gives an accelerator two static IPv4 addresses (four, two IPv4 and two IPv6, for dual-stack), anycast from its edge network; it ends TCP connections at the edge and opens new ones to the regional endpoints. Its "}<strong>{"traffic dials"}</strong>{" and endpoint weights shift a share of traffic between regions."}</Prose>

      <Prose>{"Neither mechanism knows about GPUs. Latency data says nothing about a region whose GPU pool is full, so a global router needs a "}<strong>{"capacity signal"}</strong>{" as well: each region reports spare capacity in tokens per second, the measure the "}<a href={lesson('autoscaling-gpu-resource-management', '2-count-capacity-in-tokens-and-keep-headroom')}>{"autoscaling lesson"}</a>{" uses, and the router stops sending other regions' users to a region near its limit. Weighted records, traffic dials or a router at the edge carry out that decision. Steering by latency alone fills the nearest region and leaves the next one idle; steering by capacity alone sends users far away when a nearby region would do. Real policies use latency to rank and capacity to cap."}</Prose>

      <Prose>{"What does GeoDNS look like as configuration? The programme below writes the request body that creates four latency records in Route 53, one per region, each tied to a health check so that a failing region is left out of answers. It only prints the body; sending it needs an AWS account and a hosted zone, as its docstring shows. Amazon's region codes stand in for the four regions, with Ireland in place of Amsterdam."}</Prose>

      <Program file="route53_records.py" />
      <Output file="route53_records.py.stdout.txt" />

      <Prose>{"The TTL of 60 s follows Route 53's recommendation for records with health checks: 60 s or less, so that clients notice health changes quickly. Why that matters is the subject of the next section."}</Prose>
    </section>

    <section>
      <Alias id="4-from-scratch-implementation" />
      <H2>{"4. When a region fails"}</H2>

      <Prose>{"Frankfurt fails at "}<InlineMath>{"t=0"}</InlineMath>{". Nothing changes for clients until something notices. A health checker probes each region every few seconds and marks it down after a number of consecutive misses; Route 53 probes every 10 or 30 seconds and marks an endpoint down after 3 misses by default. So detection takes about"}</Prose>

      <MathBlock label="Detection time">{"\\begin{aligned}D&=\\text{interval}\\\\&\\quad\\times\\text{threshold}.\\end{aligned}"}</MathBlock>

      <Prose>{"From "}<InlineMath>{"D"}</InlineMath>{" on, the DNS service hands out Amsterdam. But clients do not ask it again until their cached answer expires. A client whose answer was fetched just before the failure keeps using Frankfurt for almost a whole TTL; one whose answer was about to expire asks again at once. If the expiry moments are spread evenly, a client fails until the first expiry after "}<InlineMath>{"D"}</InlineMath>{", which on average is"}</Prose>

      <MathBlock label="Mean failure time behind GeoDNS">{"\\begin{aligned}&\\bar t_{\\text{GeoDNS}}\\\\&\\quad=D+\\tfrac{1}{2}\\,\\text{TTL},\\end{aligned}"}</MathBlock>

      <Prose>{"and in the worst case "}<InlineMath>{"D+\\text{TTL}"}</InlineMath>{". Some resolvers and client libraries keep answers longer than the TTL says, and those clients fail for longer still. Behind an anycast front door the client's address does not change; the edge runs its own health checks and sends new connections elsewhere once it notices, so every client fails for about "}<InlineMath>{"D"}</InlineMath>{". How large is the difference? In the lab, 30 clients, one per row, each held a cached answer from before the failure; the GeoDNS rows are sorted by when they recover. Each row is dashed in Frankfurt's colour while that client's requests fail and solid in Amsterdam's once they are served."}</Prose>

      <MrgFailoverLab />

      <Prose>{"At the default, a TTL of 60 s and checks every 10 s, detection takes 30 s. Behind anycast every client recovers at 30 s. Behind GeoDNS the clients recover one by one as their caches expire, between 30 and 90 s, except for the four marked clients whose resolvers keep answers for 600 s: they fail for 151 to 441 s and pull the average up to 92 s. Set the TTL-ignoring share to zero and the mean is 59.7 s, close to "}<InlineMath>{"D+\\text{TTL}/2=60"}</InlineMath>{". With the share still at zero, set the TTL to 0 and GeoDNS matches anycast, at the cost of a DNS lookup before every connection. Slow the checks to every 60 s and both mechanisms wait 180 s before anything happens: detection is the part of failover that no front door removes. Checking very often has its own cost, since a check that marks a healthy region down on one slow response moves traffic for nothing."}</Prose>

      <Prose>{"Two details of real front doors affect these numbers. Global Accelerator keeps sending an established connection to its endpoint, even one marked unhealthy, until the connection has been idle for its timeout (340 s for TCP); only new connections move at once. That matters when a region is still reachable but serving badly, rather than gone. And both systems fail open: if every record in a Route 53 group is unhealthy, Route 53 treats them all as healthy, and if a Global Accelerator has no healthy endpoint, it sends traffic to all of them. Section 7 returns to why that matters for residency."}</Prose>

      <Prose>{"The programme simulates the same clients, with their caches filled before the failure, for several settings, and then 10,000 clients to show the mean converge on "}<InlineMath>{"D+\\text{TTL}/2"}</InlineMath>{"."}</Prose>

      <Program file="failover_sim.py" />
      <Output file="failover_sim.py.stdout.txt" />

      <Prose>{"Requests that fail during failover should not simply be lost. A request that failed before any token was sent can be retried in another region; a stream that broke half-way cannot continue there, because the KV cache that held its state is gone with the region (section 8). Clients should retry with back-off and jitter, and within a "}<a href={lesson('inference-system-architecture-end-to-end', '7-overload-feeds-itself')}>{"retry budget"}</a>{", so that a failover does not become a retry storm against the surviving region."}</Prose>
    </section>

    <section>
      <H2>{"5. More regions, and the failures they share"}</H2>

      <Prose>{"How much does each extra region buy? Suppose each region is up a fraction "}<InlineMath>{"A"}</InlineMath>{" of the time, failures are independent, and the service is down only when every region is down at once. With "}<InlineMath>{"N"}</InlineMath>{" regions the unavailable fraction is"}</Prose>

      <MathBlock label="Unavailability with independent regions">{"U_{\\text{ind}}=(1-A)^N."}</MathBlock>

      <Prose>{"At "}<InlineMath>{"A=99.9\\%"}</InlineMath>{", one region is down 8.76 hours a year, two regions together 31.5 seconds, three 32 milliseconds: three more nines per region. That multiplication rests entirely on independence, and real regions share things: the same software release, the same configuration pushed everywhere at once, the same DNS provider, the same identity service, the same model weights with the same bug. AWS's guidance on fault isolation names one such dependency: several of its global services, Route 53 among them, have their control plane in a single region while their data plane is spread worldwide, so a recovery plan that needs to change DNS records depends on that one region. Write the shared failures as events that take every region down together, "}<InlineMath>{"\\lambda"}</InlineMath>{" times a year for "}<InlineMath>{"h"}</InlineMath>{" hours each. The service is up only when neither kind of failure is happening:"}</Prose>

      <MathBlock label="Unavailability with correlated events">{"\\begin{aligned}U=1&-\\bigl(1-U_{\\text{ind}}\\bigr)\\\\&\\times\\Bigl(1-\\frac{\\lambda h}{T}\\Bigr),\\\\T&=8760\\ \\text{h}\\end{aligned}"}</MathBlock>

      <Prose>{"Availability is often stated in "}<strong>{"nines"}</strong>{", "}<InlineMath>{"-\\log_{10}U"}</InlineMath>{": 99.9% is three nines. What happens to the total as regions are added when correlated events exist? In the lab the dashed grey line is chance alone, the dashed amber line the correlated events (one hour each), and the white line their combination; the vertical axis is logarithmic, each grid line ten times the one below, and a triangle on the bottom edge marks a value under 1 ms."}</Prose>

      <MrgAvailabilityLab />

      <Prose>{"With one correlated event a year the white line flattens at 3,600 seconds from two regions on: three regions give 3.94 nines, the same as two, and so do four and five. Chance has stopped mattering; the shared failure is everything. Set the correlated events to zero and the line falls straight through the bottom of the axis, three decades per region. This is why serious multi-region designs spend effort on independence rather than on region count: releasing a new model or configuration to one region at a time (section 9), keeping each region able to serve without the control plane, and making sure the failover path itself has no single dependency."}</Prose>

      <Prose>{"The formula also assumes that whenever any region is up, the service is up. That needs two things this lesson has not yet shown: clients must reach a healthy region quickly (section 4 measured how quickly), and that region must have room for everyone else's traffic. The second is often the one that fails."}</Prose>
    </section>

    <section>
      <H2>{"6. Failover needs spare capacity"}</H2>

      <Prose>{"Take "}<InlineMath>{"N"}</InlineMath>{" equal regions, each running at utilisation "}<InlineMath>{"u"}</InlineMath>{" of its capacity. When "}<InlineMath>{"k"}</InlineMath>{" of them fail, the same total demand "}<InlineMath>{"uN"}</InlineMath>{" lands on "}<InlineMath>{"N-k"}</InlineMath>{" survivors. Each survivor stays within its capacity only if"}</Prose>

      <MathBlock label="Survivor load">{"u'=\\frac{uN}{N-k}\\le 1"}</MathBlock>
      <MathBlock label="Highest safe utilisation">{"\\iff\\ u\\le\\frac{N-k}{N}."}</MathBlock>

      <Prose>{"To survive one regional failure ("}<strong>{"N+1"}</strong>{" provisioning: enough regions to carry the load with one missing), two regions may each run at most half full, three at most two thirds, four at three quarters. A single rule such as \u201cnever exceed 70%\u201d is wrong for small "}<InlineMath>{"N"}</InlineMath>{": with three regions at 70%, a survivor receives 105% of its capacity. What does that look like, and how does it change with the number of regions?"}</Prose>

      <MrgHeadroomLab />

      <Prose>{"At the default, three regions at 70%, the two survivors run at 105%: the dashed amber line at 66.7% shows where they had to be. Raise the count to four and the same 70% is safe (survivors at 93%). Ask for two regions lost and four regions must run at 50% or less. The wider the fleet, the smaller the share of capacity kept idle for failure, which is one reason large providers run many regions. What counts as \u201ccapacity\u201d also matters: utilisation here means the load at which latency targets still hold, not the most tokens a GPU can produce, so a survivor at 100% is already at the edge of its latency targets."}</Prose>

      <Prose>{"The spare capacity cannot be created during the failure. New replicas take minutes to start and to load weights (the "}<a href={lesson('autoscaling-gpu-resource-management', '6-headroom-has-to-cover-the-ramp-during-the-lag')}>{"autoscaling lesson"}</a>{" measures that lag), and GPUs in the surviving region may not be available to rent at all while everyone else's traffic moves there too. Until capacity catches up, the survivors must protect themselves with admission control and shed or queue what they cannot serve, as in "}<a href={lesson('rate-limiting-quota-management-fairness')}>{"Rate Limiting"}</a>{"."}</Prose>

      <Prose>{"The same headroom serves a second purpose: "}<strong>{"spill-over"}</strong>{". When a region is not down but full, the router can send some of its users to the next-nearest region with room, at the price of that region's longer round trip. Hosted model services do this for their customers. Amazon Bedrock's cross-region inference picks a region within a geography (US, EU or APAC profiles) or worldwide (global profiles) to process each request, with no extra routing charge; Azure's Global and Data Zone deployment types likewise route requests to whichever data centre has capacity, worldwide or within a data zone. Spill-over and residency meet here: a spill-over pool must stay inside the boundary the request is allowed to cross."}</Prose>

      <Prose>{"Real regions are not equal, and residency limits who may absorb whom. The programme's part 3 has four regions of different sizes and EU traffic that may only use the two EU regions. Globally there is plenty of spare capacity, more than the largest region; yet when Frankfurt fails, Amsterdam alone cannot hold the EU traffic, and 6 units of it go unserved while Virginia sits with 15 free."}</Prose>

      <Program file="capacity.py" />
      <Output file="capacity.py.stdout.txt" />

      <Prose>{"The rule therefore applies inside every boundary separately: each residency zone needs its own N+1 within the zone. For the EU here, Amsterdam would need room for all 36 units of EU traffic, or the EU would need a third region."}</Prose>
    </section>

    <section>
      <Alias id="5-production-implementations" />
      <H2>{"7. Data residency: which regions a request may use"}</H2>

      <Prose>{"Residency rules are often described loosely, so first separate two things. "}<strong>{"Law on transfers"}</strong>{": Chapter V of the EU's General Data Protection Regulation (Articles 44 to 50) governs transfers of personal data to countries outside the EU. It does not forbid them. A transfer may rest on an adequacy decision for the destination (Article 45), such as the one the European Commission adopted on 10 July 2023 for the EU–US Data Privacy Framework, which covers US companies that participate in the framework; on appropriate safeguards such as standard data protection clauses adopted by the Commission or binding corporate rules (Articles 46 and 47); or on derogations for specific situations (Article 49). "}<strong>{"Residency commitments"}</strong>{": many requirements to process data only in a named region come instead from contracts, sector regulators, public-sector procurement or a customer's own policy. Whatever their source, the router enforces a list of allowed jurisdictions per tenant. This lesson treats that list as given; deciding what a contract or law requires is a legal question, not an engineering one."}</Prose>

      <Prose>{"Providers sell the same idea as products, which shows what a residency promise usually covers. OpenAI's European data residency (announced 5 February 2025) applies to API projects created with Europe as their region: their requests are handled in Europe with zero data retention, and an existing project cannot be switched afterwards. Microsoft's Foundry deployment types (documentation updated 12 August 2026) keep data at rest in the customer's chosen geography for every type, but differ in where prompts are processed: any Azure region for Global types, only inside the EU, US or Asia-Pacific data zone for Data Zone types, and inside the chosen geography for Standard and Regional Provisioned types. Amazon Bedrock's geographic cross-region profiles keep processing within US, EU or APAC regions, and its global profiles do not. Processing location and storage location are separate promises, and a customer's contract may need both."}</Prose>

      <Prose>{"The router applies the allowed list before anything else and never relaxes it: if no allowed region is healthy and has room, the request is refused with a 503 and a reason. The matrix shows five requests against the four regions."}</Prose>

      <MrgResidencyMatrix />

      <Prose>{"Each row is a request: the contract's allowed jurisdictions and where the user is. The outlined cells are the regions the contract allows. An EU-only user near Frankfurt is served in Frankfurt (filled dot) and, while Frankfurt is down, in Amsterdam (ring). An EU-only user travelling in Sydney still goes to Europe: Amsterdam, 264 ms away, because Tokyo at 104 ms is not allowed. A US-only contract sends a user in Frankfurt across the Atlantic. An unrestricted user near Sydney goes to Tokyo. And a Canada-only contract has no allowed region at all in this fleet: the right answer is a clear refusal and a business decision (open a Canadian region or renegotiate), not a quiet route to the nearest region."}</Prose>

      <Program file="residency_router.py" />
      <Output file="residency_router.py.stdout.txt" />

      <Prose>{"The last block shows the residency rule outranking availability. With Frankfurt down and Amsterdam too busy, EU-only requests are refused while unrestricted users near Frankfurt move to Virginia. A router that \u201cfails over to anywhere\u201d would have kept the EU users served and broken their contracts. Front doors can do exactly that on their own: as section 4 noted, Route 53 treats every record as healthy when all are unhealthy, and Global Accelerator sends traffic to all endpoints when none is healthy. If residency is enforced only by which regions appear in a DNS answer, those fail-open rules can send EU traffic to Virginia during an EU-wide outage. Enforce the allowed list in the router or gateway that sees the tenant's identity, where no health fallback can override it."}</Prose>

      <Prose>{"Residency also covers more than the request in flight. The prompt, the answer, the KV cache built from them, any cached responses or prefixes, logs, traces and evaluation samples, backups and the queues that hold work all contain the tenant's data, and each must stay inside the boundary. The quiet leaks are usually here: a central log pipeline in another region, a global trace store, an analytics job that copies samples out, or a semantic cache shared across regions. Observability data in particular should be scrubbed or kept in-region, as "}<a href={lesson('observability-llm-monitoring', '7-logging-prompts-and-answers-safely')}>{"Observability"}</a>{" discusses for prompts and answers."}</Prose>
    </section>

    <section>
      <Alias id="8-what-scales-and-what-doesn-t" />
      <H2>{"8. What state can follow a request"}</H2>

      <Prose>{"When a user's next request lands in a different region, because of failover, spill-over or a trip abroad, which of the state built up for them is still there? Each kind of state has a different answer, decided by its size and by where it is kept."}</Prose>

      <Table label="State a request depends on, and what happens to it in another region" headers={['state', 'size', 'in another region']} rows={[
        ['conversation history', 'kilobytes of text', 'follows: the client resends it each turn (chat APIs are stateless), or a store in the allowed jurisdiction replicates it'],
        ['KV cache of the conversation', 'gigabytes', 'rebuilt: the next request runs prefill over the history in the new region'],
        ['prefix and prompt caches', 'gigabytes per prefix set', 'cold: the first requests pay full prefill until the cache refills'],
        ['exact and semantic answer caches', 'small entries, many of them', 'regional unless replicated; residency applies to cached answers too'],
        ['rate-limit and quota counters', 'a few numbers per tenant', 'a global limit needs a shared store or a budget split between regions'],
        ['an open response stream', 'a connection', 'lost: the client reconnects; resuming needs the event log, which stayed behind'],
      ]} />

      <Prose>{"The KV cache is the important case, because it looks like something worth moving. The "}<a href={lesson('kv-cache-memory-management')}>{"KV-cache lesson"}</a>{" counted its size: for every token, every layer stores a key and a value for every key/value head. A model shaped like Llama 3 70B (80 layers, 8 key/value heads of 128 numbers, 16-bit values) stores"}</Prose>

      <MathBlock label="KV bytes per token, Llama 3 70B shape">{"\\begin{aligned}&2\\times 80\\times 8\\\\&\\quad\\times 128\\times 2\\ \\text{B}\\\\&=327{,}680\\ \\text{B},\\end{aligned}"}</MathBlock>

      <Prose>{"so an 8,000-token conversation holds 2.62 GB of KV cache. Moving it to another region over a 1 Gbit/s share of an inter-region link takes 21 s; even at 10 Gbit/s it takes 2.1 s. Recomputing it by prefill in the new region from the conversation's text, a few tens of kilobytes, takes 1.6 s at 5,000 prefill tokens per second and 0.4 s at 20,000 (both rates assumptions; the "}<a href={lesson('disaggregated-prefill-decode', '5-price-the-move-cache-size-and-the-link')}>{"disaggregation lesson"}</a>{" makes the same comparison inside one data centre, where links are far faster). Across regions, resending the text and running prefill again wins, which is why failover re-prefills rather than migrating KV caches. Section 10's programme prints these numbers with their prices."}</Prose>

      <Prose>{"Prefix caches deserve a warning for capacity planning. In steady state a region with a warm prefix cache serves repeated system prompts cheaply (see "}<a href={lesson('prefix-caching-prompt-caching')}>{"Prefix Caching"}</a>{"); right after a failover the surviving region receives traffic whose prefixes it has never seen, so every request pays full prefill at the moment load is highest. Headroom computed from warm-cache throughput is too small for the first minutes of a failover. Within one region, "}<a href={lesson('request-routing-load-balancing', '6-sending-a-prompt-back-to-where-it-is-cached')}>{"cache-aware routing"}</a>{" restores locality; across regions there is nothing to route back to."}</Prose>

      <Prose>{"Counters are the opposite case: tiny, but they must agree. A tenant with a global limit of 1,000,000 tokens per minute who reaches two regions can use twice that if each region keeps its own bucket. The options are those of the "}<a href={lesson('rate-limiting-quota-management-fairness', '10-one-limit-many-gateways')}>{"rate-limiting lesson's section 10"}</a>{", with a longer round trip: a shared store (now a cross-region call on every decision), or a budget split between regions and rebalanced every few seconds, which tolerates a region failing at the cost of a small error. Streams are simplest to describe: the connection ends with the region, and a client that "}<a href={lesson('streaming-server-sent-events-sse', '11-reconnect-and-resume')}>{"reconnects with its last event id"}</a>{" finds no log to resume from in the new region, so the answer is generated again."}</Prose>
    </section>

    <section>
      <H2>{"9. Model weights and versions across regions"}</H2>

      <Prose>{"Every region needs its own copy of the weights before it can serve. A 70-billion-parameter model at 2 bytes per parameter is about 140 GB. One copy over a 1 Gbit/s share of a link takes 18.7 minutes, over 10 Gbit/s 1.9 minutes; a release to four regions moves three cross-region copies. Copies are therefore staged into each region's own object storage ahead of a release, and replicas load from storage in their region, never across the ocean at start-up, where the transfer would add to the "}<a href={lesson('autoscaling-gpu-resource-management', '5-from-a-signal-to-a-replica-count-and-a-replica-s-first-minutes')}>{"start-up time"}</a>{" just when capacity is needed. A region that has not finished staging a version cannot take traffic for it, so failover targets must stage every version that may be routed to them."}</Prose>

      <Prose>{"The release itself is where correlated failure (section 5) is most often born, so releases go one region at a time with a gate between stages. Here is one such rollout across the four regions."}</Prose>

      <MrgRollout />

      <Prose>{"Tokyo first sends 5% of its traffic to version 2, a canary; the "}<a href={lesson('multi-model-serving-model-routing', '7-trying-a-challenger-model')}>{"multi-model lesson"}</a>{" covers how such a challenger is judged. If error rates, latency and quality hold, the gate opens and Tokyo moves entirely; then Virginia, Amsterdam and Frankfurt follow, each after a gate. A bad version is caught while it affects one region, and rolling back means routing that region's traffic to version 1 again, which is only possible if version 1 is still staged and running somewhere."}</Prose>

      <Prose>{"The white line is one conversation. It starts in Frankfurt on version 1; at stage 4 Frankfurt fails and the conversation moves to Amsterdam, which already runs version 2. The user's next answer comes from a different model, which may answer in a different style, follow instructions differently or tokenize the history differently. For many products that is acceptable; for others, such as an agent following a plan or a tenant that has validated a specific version, it is not. The fix is to treat the model version as part of the route: the request carries the version it started with, the router only considers regions serving that version, and each region keeps the previous version running until the conversations pinned to it have ended. Recording the version that served each answer in the logs makes such changes visible."}</Prose>
    </section>

    <section>
      <H2>{"10. What crossing a region boundary costs"}</H2>

      <Prose>{"Cloud providers charge for bytes that leave a region. AWS's list prices, from its price list published 19 November 2026, are a useful example: data sent from US East (N. Virginia) to the internet costs $0.09 per GB for the first 10 TB a month beyond a free 100 GB a month shared across AWS services; data sent from US East to another AWS region costs $0.02 per GB (from Tokyo or Sydney to Virginia it is $0.09 and $0.098); data coming into a region is free. Other providers and negotiated rates differ, but the shape is common: leaving costs, arriving does not, and some routes cost more than others."}</Prose>

      <Prose>{"How many bytes does an answer take? A streamed event is far bigger than its text. One content event, exactly as Anthropic's streaming documentation shows it, is 131 bytes, of which 10 are text; the rest is the event name, JSON keys and framing. The programme counts it and prices the traffic around a request."}</Prose>

      <Program file="egress.py" />
      <Output file="egress.py.stdout.txt" />

      <Prose>{"A million answers of 500 events each are 65.5 GB, $5.89 to send to users and $1.31 more if every byte is forwarded once between regions. Against GPU time those are small numbers: streamed tokens rarely make egress expensive. What does is moving large state. One KV cache moved between regions costs $0.05 on top of its 21 s, and a busy service that moved one for every conversation would pay that millions of times; one 140 GB release to four regions costs $8.40 in transfer. The expensive surprises are the background flows: logs, traces and evaluation samples copied to a central region, caches replicated everywhere, embeddings or documents fetched from a store on another continent on every request. The "}<a href={lesson('cost-optimization-tco-analysis')}>{"Cost Optimization & TCO"}</a>{" lesson puts these items into a full cost model, and "}<a href={lesson('inference-cost-economics-compute-scaling', '2-follow-the-bill-to-the-work')}>{"Inference Cost Economics"}</a>{" shows how to follow a bill back to the work that caused it."}</Prose>
    </section>

    <section>
      <Alias id="6-visual-walkthrough" />
      <Alias id="7-decision-matrix" />
      <Alias id="9-failure-modes-and-gotchas" />
      <H2>{"11. Choosing a layout, and how it fails"}</H2>

      <Prose>{"Two basic layouts cover most services. "}<strong>{"Active-passive"}</strong>{": one region serves and a second stands by, with weights staged and perhaps a few warm replicas, ready to scale up when the first fails. It is cheaper, but failover takes as long as scaling the standby to full size, and the standby's readiness is only known when it is used. "}<strong>{"Active-active"}</strong>{": every region serves its nearby users all the time, with the headroom of section 6. Failover is a routing change, and every region's readiness is tested by real traffic every day; the price is the spare capacity, and the need to keep versions and configuration consistent everywhere. Most LLM services with users on several continents are active-active, because the regions are needed for latency anyway."}</Prose>

      <Table label="Which question each part of the design answers" headers={['question', 'mechanism', 'what it costs']} rows={[
        ['How long do far users wait?', 'regions nearer to them; edges for the handshakes', '3(a + b) + S on a new connection; only a nearer region shrinks b'],
        ['How do users find a region?', 'GeoDNS (latency, geolocation, weights) or anycast to edges', 'DNS caches delay failover by about TTL/2; anycast needs an edge network'],
        ['How fast is failover?', 'health checks; anycast or a short TTL', 'detection D = interval × threshold, plus caching'],
        ['How many regions for availability?', 'N regions, released one at a time', 'correlated failures cap the gain'],
        ['Can survivors take the load?', 'run at u ≤ (N − k)/N, per residency zone', 'idle capacity; admission control while it catches up'],
        ['Where may this request go?', 'allowed jurisdictions per tenant, checked first', 'refusals (503) instead of violations; extra regions'],
        ['What follows a request?', 'resend history; re-prefill; reconnect', 'cold caches and full prefill right after failover'],
        ['Which model answers?', 'staged weights; gated rollout; version pinning', 'old versions kept running; storage per region'],
      ]} />

      <Prose>{"Most multi-region incidents are one of a few failures, each of which an earlier section explains:"}</Prose>

      <ul>
        <li><strong>{"Failover that overloads the survivor."}</strong>{" The regions ran above "}<InlineMath>{"(N-1)/N"}</InlineMath>{", or the survivor's prefix caches were cold, and the failover turned one region's outage into two (section 6)."}</li>
        <li><strong>{"Clients stuck on the failed region."}</strong>{" Long TTLs, resolvers or client libraries that ignore them, or connections kept open to a region that still accepts them (section 4)."}</li>
        <li><strong>{"Residency broken by a fallback."}</strong>{" A fail-open health rule, a front door's own fallback or a \u201cnearest healthy region\u201d router sends restricted traffic out of its boundary during an outage (section 7)."}</li>
        <li><strong>{"Data leaving by a side door."}</strong>{" Logs, traces, caches or evaluation samples copied to another region (section 7)."}</li>
        <li><strong>{"One release, every region."}</strong>{" A configuration or model pushed everywhere at once turns independent regions into one failure (sections 5 and 9)."}</li>
        <li><strong>{"A recovery that depends on what failed."}</strong>{" The failover procedure calls a control plane, DNS change or console that is impaired by the same event (sections 1 and 5)."}</li>
        <li><strong>{"Versions that differ mid-conversation."}</strong>{" A conversation crosses regions during a rollout and changes model (section 9)."}</li>
        <li><strong>{"Egress nobody planned."}</strong>{" Background copies of state and telemetry across regions, priced per GB (section 10)."}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <Alias id="11-self-check-exercises" />
      <H2>{"Practice"}</H2>

      <Prose>{"Each task changes the places, numbers or setting of an example in the lesson. Try it before opening the hint, and the hint before the solution."}</Prose>

      <section className="mrg-practice" data-lesson-exercise>
        <H3>{"1. Serving São Paulo"}</H3>
        <Prose>{"A service with regions in Virginia and Frankfurt gains users near São Paulo (23.6° S, 46.6° W). Measured median round trips from the São Paulo cloud region are 118 ms to Virginia and 198 ms to Frankfurt. Use 36.7° N, 78.4° W for Virginia and 50.1° N, 8.7° E for Frankfurt, an access round trip of 25 ms and a server time of 300 ms. (a) What is the fibre floor for each route, and how many times the floor is each measurement? (b) What is the TTFT on a fresh direct connection, through a nearby edge, and on an open connection, for each region? (c) Which single change would help these users most?"}</Prose>
        <details><summary>Hint</summary><Prose>{"Use the haversine distance and 2d/v with v = 200,000 km/s. For (b), one round trip is the access hop plus the backbone round trip; count three of them for a fresh direct connection."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"(a) São Paulo–Virginia is about 7,488 km, so the floor is 74.9 ms and 118 ms is 1.58 times it; São Paulo–Frankfurt is about 9,832 km, a floor of 98.3 ms, and 198 ms is 2.01 times it. (b) For Virginia one round trip is 25 + 118 = 143 ms: direct 3 × 143 + 300 = 729 ms; through an edge 2 × 25 + 143 + 300 = 493 ms; open connection 443 ms. For Frankfurt one round trip is 223 ms: 969, 573 and 523 ms. (c) Serving them from Virginia rather than Frankfurt saves 80 ms per round trip; an edge saves two round trips on fresh connections; but the largest change is a region in South America, which would cut the backbone term to a few milliseconds. Which is worth it depends on how many users are there and how often they open fresh connections."}</Prose></details>
      </section>

      <section className="mrg-practice" data-lesson-exercise>
        <H3>{"2. A failover budget"}</H3>
        <Prose>{"A GeoDNS set-up uses a TTL of 35 s and health checks every 8 s that mark a region down after 4 misses. (a) If every client honours the TTL, what is the mean and the longest time a client keeps failing after a region dies, and what would an anycast front door with the same checks give? (b) At 2,000 requests per second, about how many requests fail in each case? (c) Now 20% of clients sit behind resolvers that keep answers for 900 s. What is the new mean? (d) Which one setting would you change first, and why not the others?"}</Prose>
        <details><summary>Hint</summary><Prose>{"Detection is interval × threshold. A client switches at its first cache expiry after detection; for evenly spread expiries with period P (at least as long as the detection time) the mean of that moment is D + P/2."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"(a) D = 8 × 4 = 32 s. GeoDNS: mean 32 + 35/2 = 49.5 s, longest 32 + 35 = 67 s. Anycast: 32 s for every client. (b) 2,000 × 49.5 = 99,000 failed requests against 2,000 × 32 = 64,000. (c) The 80% who honour the TTL average 49.5 s; the 20% average 32 + 900/2 = 482 s; the mean is 0.8 × 49.5 + 0.2 × 482 = 136 s, almost tripled by one fifth of the clients. (d) The TTL-ignoring clients dominate, and lowering the TTL does nothing for them; an anycast front door (or clients that connect through an address that never changes) removes the caching term for everyone. Faster checks shrink D for both mechanisms but raise the risk of marking a healthy region down on a short blip."}</Prose></details>
      </section>

      <section className="mrg-practice" data-lesson-exercise>
        <H3>{"3. Nines that stop adding up"}</H3>
        <Prose>{"Each of three regions is up 99.8% of the time, independently. (a) How many seconds a year are all three down together by chance? (b) Shared releases also cause about two all-region outages every five years, each lasting 6.5 hours. What is the total availability in nines? (c) Does a fourth region help? (d) A colleague says \u201ca 0.1% chance each month that a bad release takes down every region\u201d and multiplies the three-region availability by 0.999. What is wrong with that calculation, and what extra number would you ask for?"}</Prose>
        <details><summary>Hint</summary><Prose>{"Unavailability by chance is (1 − A)³ times the seconds in a year (31,536,000). A correlated event contributes its rate times its duration as a fraction of the year."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"(a) 0.002³ = 8 × 10⁻⁹, times 31,536,000 s ≈ 0.25 s a year. (b) 0.4 events × 6.5 h = 2.6 h = 9,360 s a year, a fraction of 2.6/8,760 ≈ 2.97 × 10⁻⁴. Combined, U ≈ 2.968 × 10⁻⁴ and availability is about 3.53 nines: chance contributes almost nothing. (c) A fourth region cuts the chance term to 0.0005 s, and the total stays at 3.53 nines; only fewer or shorter shared outages help. (d) A probability that an event happens in a month is not a fraction of time down: the event's cost depends on how long it lasts. Multiplying an availability by an event probability mixes the two. Ask how long such an outage lasts; then unavailability from it is about 12 × 0.001 × duration / 8,760 h a year (for example 0.012 events a year of 4 h is about 5.5 × 10⁻⁶)."}</Prose></details>
      </section>

      <section className="mrg-practice" data-lesson-exercise>
        <H3>{"4. Unequal regions and a boundary"}</H3>
        <Prose>{"Three regions have capacities of 55, 30 and 15 units and run at 62% each (loads 34.1, 18.6 and 9.3). (a) Which single failure cannot be absorbed, and what share of all demand is then unserved? (b) What common utilisation would let the fleet survive losing any one region? Write the rule for unequal regions. (c) The 30- and 15-unit regions are the only two inside a residency boundary, and 20 units of demand may only be served there. Which failure breaks that, even at the utilisation from (b), and what is the smallest capacity the 15-unit region would need?"}</Prose>
        <details><summary>Hint</summary><Prose>{"Survivors can absorb a failure only if their total capacity is at least the total demand. The worst failure is the largest region. Apply the same test inside the boundary using only the boundary's own regions and demand."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"(a) Total demand is 0.62 × 100 = 62 units. Losing the 55-unit region leaves 45 units for 62: 17 units, about 27.4% of demand, unserved. Losing the 30 leaves 70 and losing the 15 leaves 85, both enough. (b) The fleet survives any single loss if u × 100 ≤ 100 − 55, so u ≤ 45%. For unequal regions with one common utilisation, "}<InlineMath>{"u\\le 1-C_{\\max}/\\textstyle\\sum C"}</InlineMath>{". (c) If the 30-unit region fails, the boundary's 20 units must fit in the 15-unit region: 5 units go unserved however idle the 55-unit region is. The 15-unit region needs at least 20 units (the 30-unit region already has more than 20, so losing the smaller one is fine)."}</Prose></details>
      </section>

      <section className="mrg-practice" data-lesson-exercise>
        <H3>{"5. Implement: a router that spills over"}</H3>
        <Prose>{"Copy "}<code>{"residency_router.py"}</code>{" and "}<code>{"mr_common.py"}</code>{". Replace the utilisation threshold with explicit capacity: Frankfurt 3, Amsterdam 2, Virginia 3, Tokyo 2 concurrent requests, each request using one. A request goes to the nearest allowed healthy region with a free slot and spills to the next-nearest when that one is full; it is refused only when every allowed healthy region is full. Keep the 503 reasons. Run, in this order: four EU-only requests from users near Frankfurt, two unrestricted requests from near Frankfurt, three unrestricted requests from near Sydney and one Canada-only request from near Virginia, first with all regions healthy and then with Frankfurt down (starting each run with empty regions). Report where each request goes, then explain what the order of requests did to the EU-only users in the second run and propose a fix."}</Prose>
        <details><summary>Hint</summary><Prose>{"Keep a dictionary of slots used per region. Sort the allowed healthy regions by round trip from the user's site and take the first with a free slot."}</Prose></details>
        <details><summary>Worked solution</summary>
          <Prose>{"One implementation of the routing function:"}</Prose>
          <pre tabIndex={0} aria-label="Solution code"><code>{`CAPACITY = {"Frankfurt": 3, "Amsterdam": 2, "Virginia": 3, "Tokyo": 2}

def route(policy, site, healthy, used):
    eligible = [r for r in REGIONS if JURISDICTION[r] in ALLOWED[policy]]
    if not eligible:
        return None, "503: no region in an allowed jurisdiction"
    alive = [r for r in eligible if healthy[r]]
    if not alive:
        return None, "503: every allowed region is down"
    for region in sorted(alive, key=lambda r: rtt_ms(site, r)):   # nearest first
        if used[region] < CAPACITY[region]:
            used[region] += 1
            return region, f"{rtt_ms(site, region)} ms"
    return None, "503: every allowed region is full"`}</code></pre>
          <Prose>{"A Python 3.12 run gives, with all regions healthy: the first three EU-only requests to Frankfurt (0 ms), the fourth to Amsterdam (11 ms); the unrestricted Frankfurt users to Amsterdam (11 ms) and Virginia (94 ms); the Sydney users to Tokyo, Tokyo (104 ms) and then Virginia (202 ms), because Tokyo is full; the Canada-only request refused (no region in an allowed jurisdiction). With Frankfurt down: the first two EU-only requests to Amsterdam, the third and fourth refused (every allowed region is full); the unrestricted Frankfurt users to Virginia twice; Sydney users to Tokyo, Tokyo, Virginia; Canada refused. Order decided how many EU users were served. Run the same requests with the two unrestricted Frankfurt users first: with all regions healthy they take two Frankfurt slots and the fourth EU-only request is refused; with Frankfurt down they take both Amsterdam slots and all four EU-only requests are refused, although the unrestricted users could have gone to Virginia and the restricted users had nowhere else to go. A fix is to reserve capacity in a boundary's regions for the traffic that can only go there: unrestricted requests may use an EU region only while its free slots exceed the reserve, and spill to Virginia otherwise."}</Prose>
        </details>
      </section>

      <section className="mrg-practice" data-lesson-exercise>
        <H3>{"6. Diagnose: answers that changed style"}</H3>
        <Prose>{"During a week-long rollout, support tickets report that the assistant \u201cforgot its formatting rules\u201d part-way through long conversations. Only conversations that started on two particular days are affected, and only some of those. Request logs record the region and the model version for each answer. Suggest what happened, what the logs should show, and a fix that keeps rollouts region by region."}</Prose>
        <details><summary>Hint</summary><Prose>{"What else happened on those two days besides the rollout? Look for conversations whose answers came from more than one region."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Likely cause: on those days some conversations moved between regions (a failover, a capacity spill-over or routing changes), while the regions ran different model versions, so later turns were answered by the other version, which follows the system prompt's formatting differently. The logs should show affected conversations with answers from two regions and two version values, the switch coinciding with the region change; unaffected conversations on the same days stayed in one region or crossed between regions on the same version. Fix: carry the starting model version with each conversation's requests and let the router consider only regions serving that version; keep the previous version running (and staged in failover targets) until conversations pinned to it have ended, or until a cut-off after which the change is announced. Add the served version to the response metadata so clients can detect a change."}</Prose></details>
      </section>

      <section className="mrg-practice" data-lesson-exercise>
        <H3>{"7. Design a layout"}</H3>
        <Prose>{"A tutoring service has 55% of its traffic from Europe, 30% from North America and 15% from Southeast Asia. Schools in the EU (40% of all traffic) require processing inside the EU. Targets: TTFT under 1 s for a student opening the app, no more than one hour of total outage a year, and no EU request processed outside the EU. Propose regions, steering, headroom, residency enforcement, handling of state and a release process, and give criteria a reviewer can check."}</Prose>
        <details><summary>Hint</summary><Prose>{"Start from the residency zone: how many EU regions does the EU's own traffic need to survive losing one? Then check the TTFT budget for the farthest users on a fresh connection, and the correlated-failure budget against the one-hour target."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"One reasonable design: two EU regions sized so that either can carry all EU-restricted traffic plus the share of other European traffic it serves (or three EU regions at two thirds); one North American region and one Southeast Asian region, each able to spill to the other or to Europe for unrestricted traffic, so the non-EU fleet also has N+1 counting the EU regions' spare room; anycast edges in all three areas so that fresh connections pay handshakes locally; a router at the edge that reads the school's contract, applies the EU list first, then health, capacity and measured round trip, and refuses with a 503 rather than leaving the EU; conversation history resent by the client, re-prefill on any move, per-region prefix caches with failover headroom computed from cold-cache throughput; logs and evaluation samples kept in-region; weights staged in every region before each release, region-by-region rollout with gates, and conversations pinned to their starting version. Criteria: a fresh-connection TTFT under 1 s at the 95th percentile from each area with one region down; a game-day test removing each region in turn with no survivor above 100% and no EU request in a non-EU region (checked in the logs); correlated-outage budget: at most one all-region event a year and each kept under one hour, so releases and configuration go to one region at a time; failover recovery that uses no control-plane call; and egress per month within a stated budget. Other layouts, such as EU-only processing for all European traffic, are valid if they meet the same criteria."}</Prose></details>
      </section>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="further-learning">
      <H2>{"Further learning"}</H2>
      <ul>
        <li><a href="https://sre.google/sre-book/load-balancing-frontend/">{"Google SRE book, chapter 19: Load Balancing at the Frontend"}</a>{" (Piotr Lewandowski and Sarah Chavis, 2016; free online). DNS steering, why authoritative servers see resolvers rather than users, TTLs, and virtual IP addresses. Read with sections 3 and 4."}</li>
        <li><a href="https://docs.aws.amazon.com/whitepapers/latest/aws-fault-isolation-boundaries/abstract-and-introduction.html">{"AWS Fault Isolation Boundaries"}</a>{" (whitepaper, AWS). Regions and zones as failure boundaries, control planes against data planes, static stability and the global services whose control planes live in one region. Read with sections 1 and 5."}</li>
        <li><a href="https://learn.microsoft.com/en-us/azure/networking/azure-network-latency">{"Azure network round-trip latency statistics"}</a>{" (Microsoft Learn, data for the 30 days ending 30 July 2026). The full table this lesson's round trips come from: use it to redo section 2 for your own users' nearest regions."}</li>
        <li><a href="https://www.rfc-editor.org/rfc/rfc4786.html">{"RFC 4786: Operation of Anycast Services"}</a>{" (Abley and Lindqvist, December 2006). How one address is served from many places and what that means for long-running connections. A protocol-level read for after section 3."}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="references">
      <Alias id="10-primary-sources" />
      <H2>{"Technical references"}</H2>
      <Prose>{"Pages were read on 9 December 2026 unless a date is given."}</Prose>
      <ul>
        <li><a href="https://learn.microsoft.com/en-us/azure/networking/azure-network-latency">{"Microsoft, Azure network round-trip latency statistics"}</a>{" (updated 20 August 2026; P50 of 1-minute probes, 30 days ending 30 July 2026): every measured round trip in sections 2, 7 and practice 1."}</li>
        <li><a href="https://en.wikipedia.org/wiki/Optical_fiber">{"Optical fiber (Wikipedia)"}</a>{": signals in fibre travel at around 200,000 km/s (section 2)."}</li>
        <li><a href="https://www.rfc-editor.org/rfc/rfc8446.html">{"RFC 8446, TLS 1.3"}</a>{": the 1-RTT full handshake and 0-RTT early data (section 2)."}</li>
        <li><a href="https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-latency.html">{"Amazon Route 53, latency-based routing"}</a>{": latency data from AWS traffic over time; EDNS client subnet (section 3)."}</li>
        <li><a href="https://docs.aws.amazon.com/Route53/latest/APIReference/API_ResourceRecordSet.html">{"Route 53 API, ResourceRecordSet"}</a>{": SetIdentifier, Region, TTL (60 s or less with health checks), HealthCheckId; all-unhealthy groups treated as healthy (sections 3, 4, 7)."}</li>
        <li><a href="https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/dns-failover-determining-health-of-endpoints.html">{"Route 53, how health checks decide health"}</a>{": 10 or 30 s intervals, failure threshold (default 3), more than 18% of checkers healthy (section 4)."}</li>
        <li><a href="https://docs.aws.amazon.com/global-accelerator/latest/dg/introduction-how-it-works.html">{"AWS Global Accelerator, how it works"}</a>{": anycast static addresses (two IPv4; four for dual-stack), TCP ended at the edge, health checks, 340 s idle timeout for established connections, traffic dials and weights, all endpoints used when none is healthy (sections 3, 4, 7)."}</li>
        <li><a href="https://docs.aws.amazon.com/whitepapers/latest/aws-fault-isolation-boundaries/control-planes-and-data-planes.html">{"AWS, control planes and data planes"}</a>{" and "}<a href="https://docs.aws.amazon.com/whitepapers/latest/aws-fault-isolation-boundaries/global-services.html">{"global services"}</a>{": static stability; Route 53's control plane in us-east-1 (sections 1, 5)."}</li>
        <li><a href="https://gdpr-info.eu/chapter-5/">{"GDPR Chapter V"}</a>{", Articles 44–50, with "}<a href="https://gdpr-info.eu/art-46-gdpr/">{"Article 46"}</a>{" (standard data protection clauses, binding corporate rules); "}<a href="https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/eu-us-data-transfers_en">{"European Commission, EU–US data transfers"}</a>{": adequacy decision for the Data Privacy Framework adopted 10 July 2023 (section 7)."}</li>
        <li><a href="https://openai.com/index/introducing-data-residency-in-europe/">{"OpenAI, Introducing data residency in Europe"}</a>{" (5 February 2025, updated to 16 January 2026): per-project residency, in-region handling with zero data retention (section 7)."}</li>
        <li><a href="https://learn.microsoft.com/en-us/azure/ai-foundry/foundry-models/concepts/deployment-types">{"Microsoft Foundry, deployment types"}</a>{" (updated 12 August 2026): Global, Data Zone and Standard processing locations; data at rest in the chosen geography (sections 6, 7)."}</li>
        <li><a href="https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html">{"Amazon Bedrock, cross-region inference"}</a>{": geographic and global inference profiles, no extra routing cost, traffic kept on the AWS network, processing region in CloudTrail (sections 6, 7)."}</li>
        <li>{"Llama Team, Meta, "}<a href="https://arxiv.org/abs/2407.21783">{"The Llama 3 Herd of Models"}</a>{" (2024), Table 3: 70B model with 80 layers, model dimension 8,192, 64 attention heads and 8 key/value heads (section 8)."}</li>
        <li><a href="https://platform.claude.com/docs/en/build-with-claude/streaming">{"Anthropic, Streaming messages"}</a>{": the content_block_delta event counted in section 10."}</li>
        <li>{"AWS price list for data transfer, offer AWSDataTransfer, region us-east-1, published 19 November 2026 (from the public price-list endpoint "}<code>{"pricing.us-east-1.amazonaws.com"}</code>{"): internet egress and inter-region rates in section 10."}</li>
      </ul>
      <Prose>{"Runnable files: "}<a href={CODE + 'README.md'} download>{"README.md"}</a>{" explains how to run them, and "}<a href={CODE + 'data-provenance.md'} download>{"data-provenance.md"}</a>{" says where every input comes from. The shared module "}<a href={CODE + 'mr_common.py'} download>{"mr_common.py"}</a>{" must sit in the same folder as the programmes that import it. Each "}<code>{".stdout.txt"}</code>{" file is the saved output of a run with Python 3.12.8 and only the standard library."}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="readiness">
      <Alias id="closing-the-inference-system-design-arc" />
      <H2>{"Ready to continue"}</H2>
      <Prose>{"In brief: distance sets a floor of 1 ms of round trip per 100 km, and a fresh connection pays it about three times; edges remove handshake trips, not the trip to the region. GeoDNS decides at lookup time and is slowed by caches; anycast decides at the edge for every connection. Detection time bounds every failover. Extra regions multiply availability only as far as failures are independent. Survivors stay within capacity only at utilisation up to (N − k)/N, inside each residency zone separately. Residency is checked first and never relaxed, and covers logs and caches as well as requests. Conversation text follows a request, KV caches are rebuilt by prefill, prefix caches start cold, counters need a shared or split budget. Weights are staged per region and versions rolled out one region at a time, with conversations pinned to their version. Moving state, not streaming tokens, is what makes cross-region traffic expensive."}</Prose>
      <Prose>{"You are ready to move on if you can, without the page: compute the floor and the TTFT for a user and a region on fresh and open connections; estimate how long clients fail after a region dies behind GeoDNS and behind anycast; show why correlated failures cap availability; size a fleet's utilisation for one or two regional losses, including inside a residency boundary; route a request under a residency rule and refuse it correctly; say what happens to each kind of state when a request moves; and plan a region-by-region model rollout."}</Prose>
      <Prose>{"This lesson closes the section on inference system design. The next section, Long Context & Retrieval, begins with "}<a href={lesson('context-window-extension-rope-scaling-yarn-ntk-aware')}>{"Context Window Extension"}</a>{": the long conversations whose KV caches section 8 found too large to move are the subject of how models are made to handle them at all."}</Prose>
    </section>
  </div>;
}

export default {
  title: 'Multi-Region & Global Inference Infrastructure',
  slug: 'multi-region-global-inference-infrastructure',
  readTime: '~70 min read + 80 min practice',
  content: MultiRegionLesson,
};
