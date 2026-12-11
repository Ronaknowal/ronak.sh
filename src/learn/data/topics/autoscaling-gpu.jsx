import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as InlineMath, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { useCodeDownload } from '../../components/content/LessonCodeDownloads.jsx';
import { LessonIntro, LessonTable } from '../../components/lesson-labs/LessonElements.jsx';
import { TraceFigure, ControlLoopFigure, SignalLab, LifecycleLab, FlapFigure, DrainLab } from '../../components/lesson-labs/autoscaling/AutoscalingFigures.jsx';
import { FleetLab } from '../../components/lesson-labs/autoscaling/FleetLab.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/autoscaling/autoscaling.css';

const BASE = '/learn-code/autoscaling-gpu/';
const lesson = id => `/learn/path/full-curriculum/${id}?module=large-language-models`;

/** Inline code that may break only after _ : . / or - (never inside a word). */
function C({ children }) {
  const parts = String(children).split(/(?<=[_:./-])|(?<=[a-z])(?=[A-Z])/);
  return <code>{parts.flatMap((part, i) => (i < parts.length - 1 ? [part, <wbr key={i} />] : [part]))}</code>;
}

function Program({ file, language = 'python' }) {
  return <RemoteCodeBlock source={BASE + file} filename={file} language={language} />;
}

function Output({ file }) {
  return <RemoteCodeBlock source={BASE + file} filename={file} language="text" />;
}

function Eq({ children, label = 'Equation' }) {
  return <div className="as-math" role="region" tabIndex={0} aria-label={label}><MathBlock>{children}</MathBlock></div>;
}

function Asset({ file }) {
  useCodeDownload({ filename: file, kind: 'asset', downloadUrl: BASE + file, title: file });
  return null;
}

function Exercise({ title, children, hint, solution }) {
  return <div className="lesson-exercise" data-lesson-exercise="">
    <H3>{title}</H3>
    {children}
    <details><summary>Hint</summary><Prose>{hint}</Prose></details>
    <details><summary>Worked solution</summary>{solution}</details>
  </div>;
}

const Alias = ({ id }) => <span id={id} aria-hidden="true" />;

function AutoscalingLesson() {
  return <div className="lesson-flow as-lesson">
    {['README.md', 'data-provenance.md', 'azure-llm-conversation-2023.csv', 'AZURE-DATA-LICENSE.txt', 'fleet-results.json'].map(f => <Asset key={f} file={f} />)}

    <LessonIntro exampleKind="Python simulations, one real traffic hour and Kubernetes configuration">
      {'A chat service runs its model on rented GPUs. Each GPU costs the same per hour whether it is answering questions or waiting for them, and the number of questions changes from minute to minute. Rent too few and users wait or are turned away; rent too many and the bill pays for idle hardware. A new GPU replica also takes minutes to become useful, so the decision to add one has to be made before the demand it is meant to serve arrives.'}
    </LessonIntro>

    <Prose opening="summary">
      {'We will measure one real hour of LLM traffic, turn demand into a replica count, follow a scale-up through the control loop that carries it out, and simulate reactive and forecast-led policies that pay the same start-up delay. Then we map the hand-written rules onto the Kubernetes Horizontal Pod Autoscaler and KEDA, and use spot capacity without losing the requests it is serving.'}
    </Prose>

    <Prose opening="prerequisites">
      <strong>{'Prerequisites: '}</strong>
      <a href={lesson('queueing-theory-for-llm-serving')}>{'Queueing Theory for LLM Serving'}</a>
      {' explains why waiting time climbs steeply as utilisation approaches 1. '}
      <a href={lesson('continuous-batching-pagedattention')}>{'Continuous Batching & PagedAttention'}</a>
      {' and '}
      <a href={lesson('kv-cache-memory-management')}>{'KV-Cache & Memory Management'}</a>
      {' explain the KV-cache pool that limits how many requests a replica holds. '}
      <a href={lesson('request-routing-load-balancing')}>{'Request Routing & Load Balancing'}</a>
      {' covers how requests are spread across the replicas this lesson adds and removes. We recall each idea where it is used.'}
    </Prose>

    <Prose opening="route">
      {'First pass: sections 1–9, running the four labs and the programs beside them, then practice tasks 1–5 and 8. Section 10 maps the rules onto Kubernetes tools; section 11 is a deeper branch on failures that only appear in production. Return to them when you configure a real cluster.'}
    </Prose>

    <Alias id="1-why-it-exists" />
    <Alias id="1-start-with-the-problem" />
    <H2>{'1. Demand moves faster than a replica arrives'}</H2>

    <Prose>
      {'Start with real traffic. Microsoft published a one-hour sample of requests to an Azure LLM conversation service, timestamped 16 November 2023: each row is an arrival time with the number of prompt tokens and generated tokens. Adding both counts over each minute and dividing by 60 gives demand in thousands of tokens per second (k tok/s). The drawing shows those 58 complete minutes.'}
    </Prose>

    <TraceFigure />

    <Prose>
      {'Read the bars from left to right. Demand averages 7.59 k tok/s but ranges from 3.60 to 13.35 within the hour. The highlighted minutes 17 to 22 show the steepest climb: 3.98 k tok/s added in five minutes, from 6.39 to 10.38. After the peak at minute 31, demand falls by more than half in six minutes.'}
    </Prose>

    <Prose>
      {'A '}<strong>{'replica'}</strong>{' is one running copy of the model with the GPU memory it needs, placed behind a load balancer with its siblings. The '}
      <a href={lesson('inference-system-architecture-end-to-end')}>{'end-to-end serving architecture'}</a>
      {' lesson draws where replicas sit. '}<strong>{'Autoscaling'}</strong>{' changes how many replicas exist. Two facts make it hard for LLMs. First, a rented GPU costs the same per hour idle or busy, so spare replicas are pure expense. Second, a new replica must copy tens to hundreds of gigabytes of weights into GPU memory before it can answer anything, which takes minutes. A replica requested at minute 17 of this trace, with a five-minute start, would arrive only as the climb ended.'}
    </Prose>

    <Prose>
      {'The two errors also cost different things. One spare replica for an hour costs one GPU-hour. Too few replicas for a minute means requests queue, time to first token rises, and some clients retry, which adds load at the worst moment. The rest of the lesson builds a policy that balances these errors: how many replicas the demand needs, which measurement shows that need early, how the request becomes a running replica, and how far ahead it must be made.'}
    </Prose>

    <Alias id="2-core-intuition" />
    <Alias id="2-build-the-intuition" />
    <H2>{'2. Count capacity in tokens and keep headroom'}</H2>

    <Prose>
      {'To turn demand into a replica count we need one replica’s capacity in the same unit. Requests are a poor unit: in the trace, a tenth of requests carry fewer than 368 tokens and a tenth more than 2,820. Tokens per second at a stated prompt/answer mix are better. Call '}<InlineMath>{'\\mu'}</InlineMath>
      {' the rate one replica can serve while still meeting its latency target, measured by a load test that replays the service’s real mix. A replica at a different mix has a different '}<InlineMath>{'\\mu'}</InlineMath>
      {': prompt tokens are processed in parallel during prefill, while generated tokens each need a decode step, as '}
      <a href={lesson('inference-cost-economics-compute-scaling')}>{'Inference Cost Economics'}</a>
      {' shows when it explains why service rates depend on the workload.'}
    </Prose>

    <Prose>
      {'Running a replica at exactly '}<InlineMath>{'\\mu'}</InlineMath>
      {' is a mistake. The queueing lesson showed that mean waiting time grows without bound as utilisation '}<InlineMath>{'\\rho'}</InlineMath>
      {' approaches 1, because random arrivals bunch up. So we plan each replica for a target utilisation '}<InlineMath>{'\\rho < 1'}</InlineMath>
      {', leaving '}<InlineMath>{'1-\\rho'}</InlineMath>{' of its capacity as headroom. With demand '}<InlineMath>{'\\lambda'}</InlineMath>{' in k tok/s, the replicas needed are'}
    </Prose>

    <Eq label="Replica count">{'N = \\left\\lceil \\frac{\\lambda}{\\mu\\,\\rho} \\right\\rceil'}</Eq>

    <Prose>
      {'The ceiling rounds up because replicas are whole. Throughout the lesson we use '}<InlineMath>{'\\mu = 1.5'}</InlineMath>{' k tok/s and '}<InlineMath>{'\\rho = 0.75'}</InlineMath>
      {'. Both are assumptions standing in for a load test, not measurements of a particular GPU. Each replica is then planned for 1.125 k tok/s. Demand of 9.0 k tok/s needs '}<InlineMath>{'\\lceil 9.0/1.125 \\rceil = 8'}</InlineMath>
      {' replicas, which run at utilisation 9.0/12 = 0.75. The trace’s mean minute needs 7 replicas and its busiest minute 12. A fleet fixed at 12 would leave almost five replicas idle on average; a fleet fixed at 7 would run above its planned utilisation in 21 of the 58 minutes.'}
    </Prose>

    <Prose>
      {'The program below collects the lesson’s arithmetic in one place: the replica count, how long headroom lasts on a ramp, weight-loading time, start-up overhead and a spot fleet’s price. We will meet each result in its own section. The '}
      <a href={BASE + 'README.md'}>{'program guide'}</a>{' lists every file and how to run it; '}
      <a href={BASE + 'data-provenance.md'}>{'data provenance'}</a>{' describes the trace and its licence.'}
    </Prose>

    <Program file="capacity_rule.py" />
    <Output file="capacity_rule.py.stdout.txt" />

    <Alias id="3-mathematical-foundation" />
    <Alias id="3-make-the-idea-precise" />
    <H2>{'3. The control loop that changes the count'}</H2>

    <Prose>
      {'A replica count on paper does not start a GPU. In a Kubernetes cluster several components pass the decision along, and each adds delay. Follow the numbered arrows: the top row measures, the bottom row acts, and the dashed amber arrow is the new replica joining the others.'}
    </Prose>

    <ControlLoopFigure />

    <Prose>
      {'Start at the load balancer on the left: it sends each request to a replica that is Ready. Each replica runs an inference engine such as vLLM, which publishes metrics: how many requests are waiting, how full its KV cache is, and the time to first token (TTFT), how long a request waits before its first output token. Prometheus collects these on a fixed schedule (arrow 1). The autoscaler, either the Kubernetes Horizontal Pod Autoscaler (HPA) or KEDA, which drives an HPA for you, reads them and computes a replica count (arrow 2). Changing the Deployment’s replica field creates a pod object immediately (arrow 3), but the pod still needs a GPU.'}
    </Prose>

    <Prose>
      {'If no node has a free GPU, the pod waits in the Pending state. A '}<strong>{'node autoscaler'}</strong>{' (Cluster Autoscaler or Karpenter) notices pods that cannot be scheduled and asks the cloud for a new GPU machine (arrow 4). So there are two loops: one changes the number of pods, the other changes the number of machines those pods can run on. Once placed, the pod pulls its container image, loads the model weights and warms up (arrow 5). Only after its readiness check passes does it join the load balancer’s endpoints and receive traffic (arrow 6). The delays in the list add up; section 5 follows one replica through them second by second.'}
    </Prose>

    <Alias id="4-from-scratch-implementation" />
    <H2>{'4. Measure the signal that shows headroom'}</H2>

    <Prose>
      {'The loop is only as good as the number it reads. A web server is often scaled on CPU utilisation, and a GPU server is tempting to scale on GPU utilisation. What does that number measure? NVIDIA’s management library defines the utilisation that '}<C>{'nvidia-smi'}</C>
      {' reports as the percent of time over the last sample period during which one or more kernels was executing on the GPU. It records whether the GPU was busy, not how much more work it could take.'}
    </Prose>

    <Prose>
      {'The question for this lab: as more requests arrive at one replica, which measurement shows that it is about to run out of room? The drawing is a constructed replica whose KV-cache pool holds 200 average-length requests. The top strip is one second of GPU time: each amber block is one decode step for the whole running batch, with a millisecond of scheduling between steps. The grid is the KV pool, one cell per request slot. The rose dots are requests waiting for a slot.'}
    </Prose>

    <SignalLab />

    <Prose>
      {'Move the slider from 0 to 5. Kernel time jumps from idle to 96% busy, because continuous batching runs decode steps back to back while any request is in flight. From 5 to 200 it barely changes, reaching 97%: a larger batch makes each step a little longer, but the GPU was already busy. Meanwhile the KV grid fills cell by cell, and only past 200 do rose dots appear, each one a request whose first token is now delayed. GPU utilisation saturates at light load and then says nothing; KV-cache usage and waiting requests track the remaining room.'}
    </Prose>

    <Prose>
      {'vLLM publishes exactly these quantities: '}<C>{'vllm:kv_cache_usage_perc'}</C>{' (the fraction of KV blocks in use, 1 meaning full), '}<C>{'vllm:num_requests_waiting'}</C>
      {' and a time-to-first-token histogram '}<C>{'vllm:time_to_first_token_seconds'}</C>
      {'. Memory “used” as reported by the driver is no better a signal: vLLM reserves a configured fraction of GPU memory for weights and its KV pool when it starts, so the driver sees that memory as used whether the pool is empty or full. CPU utilisation is weaker still, because the GPU does almost all of the work.'}
    </Prose>

    <Prose>
      {'Each signal has a role. Waiting requests rise first when demand exceeds what the batch can admit, so they suit a scale-up trigger. KV usage near 1 warns that the next long request will wait or force the engine to preempt one in progress. Time to first token is what users feel and what a service-level objective (SLO) is written in, but by the time its 99th percentile breaches, users are already affected. The rule in the next section uses waiting requests as the main signal and treats the others as additional reasons to scale up.'}
    </Prose>

    <Alias id="5-production-implementation" />
    <H2>{'5. From a signal to a replica count, and a replica’s first minutes'}</H2>

    <Prose>
      {'Suppose we target 5 waiting requests per replica on average. If 4 replicas report an average of 9.6, the fleet is 1.92 times over target, so it should become '}<InlineMath>{'\\lceil 4 \\times 1.92 \\rceil = 8'}</InlineMath>
      {' replicas. This proportional rule is the one the Kubernetes HPA documents. With '}<InlineMath>{'N'}</InlineMath>{' current replicas, metric value '}<InlineMath>{'x'}</InlineMath>{' (averaged over replicas) and target '}<InlineMath>{'x^{*}'}</InlineMath>{', the rule is'}
    </Prose>

    <Eq label="HPA replica rule">{'N_{\\text{new}} = \\left\\lceil N \\cdot \\frac{x}{x^{*}} \\right\\rceil'}</Eq>

    <Prose>
      {'It is the same idea as section 2’s formula: if each replica should carry a fixed amount, the count scales with the total. Three refinements stop it from chasing noise. A '}<strong>{'tolerance'}</strong>
      {' (10% by default) skips any change when the ratio is between 0.9 and 1.1. A '}<strong>{'stabilization window'}</strong>
      {' remembers recent recommendations: to scale down, the HPA uses the highest recommendation of the last 300 seconds by default, so the count drops only after demand has stayed low for the whole window. '}<strong>{'Rate policies'}</strong>
      {' cap each change; by default scale-up may at most double the count or add 4 pods per 15 seconds, whichever is more. The decision is asymmetric on purpose:'}
    </Prose>

    <LessonTable caption="When the rule adds or removes replicas"
      headers={['Decision', 'Condition', 'Why']}
      rows={[
        ['Scale up now', 'any signal breaches: waiting per replica above target by more than the tolerance, KV usage above its limit, or TTFT p99 above the SLO', 'each signal catches a different failure; waiting for all of them means users are already affected'],
        ['Scale down', 'every recommendation in the window is below the current count', 'removing a replica is quick, but getting it back costs a full start-up'],
        ['Hold', 'otherwise', 'a ratio within the tolerance is treated as noise'],
      ]} />

    <Prose>
      {'The program writes this rule out step by step and runs it on a constructed sequence of readings, one every 15 seconds, with a 60-second scale-down window so the effect fits in a short table.'}
    </Prose>

    <Program file="hpa_rule.py" />
    <Output file="hpa_rule.py.stdout.txt" />

    <Prose>
      {'At 15 s the ratio 1.06 is inside the tolerance, so nothing changes. At 30 s the ratio 1.92 asks for 8. At 45 s the raw answer is 23, but the rate policy allows at most double, 16; at 60 s it reaches the maximum of 20. From 90 s the raw recommendation falls to 12, 9 and 10, yet the count stays at 20 because 20 is still in the 60-second window. At 135 s the window holds only 12, 9, 10 and 4, so the count drops to its highest value, 12. A longer window would hold it longer.'}
    </Prose>

    <H3>{'What happens between the decision and the first served token'}</H3>

    <Prose>
      {'Now follow one new replica after the HPA asks for it. The time line below is constructed from stated assumptions rather than measured: one 15-second decision period, 3 minutes to add a GPU node, 1 minute to schedule the pod and pull its image, 175 seconds to read 140 GB of weights (70 billion parameters at 2 bytes) at 0.8 GB/s, and 20 seconds of warm-up. The amber bar is the time the GPU is rented; the blue bar is the time it serves.'}
    </Prose>

    <LifecycleLab />

    <Prose>
      {'With no free GPU, the replica is Ready 7 minutes 30 seconds after the decision; with a free node it is Ready at 4:30. Everything before Ready is rented but useless. After 30 minutes of serving, a scale-down removes the replica: it first stops receiving new requests, then finishes those in flight (the rose drain bar), then exits. Draining takes about as long as the longest answer still being generated, so it is much shorter than a start.'}
    </Prose>

    <Prose>
      {'Each start therefore costs a fixed amount of rented time. Let '}<InlineMath>{'L'}</InlineMath>{' be the load time, from request to Ready, and '}<InlineMath>{'S'}</InlineMath>
      {' the time the replica then serves before it is removed. The share of its rented time spent starting up is'}
    </Prose>

    <Eq label="Start-up overhead">{'\\text{overhead} = \\frac{L}{L + S}'}</Eq>

    <Prose>
      {'With a 3-minute start, serving 10 minutes gives 3/13 = 23.1%, 30 minutes gives 9.1% and 60 minutes 4.8% (printed by '}<C>{'capacity_rule.py'}</C>
      {' above). Requiring overhead at most 10% means serving at least '}<InlineMath>{'S \\ge L(1-0.1)/0.1 = 27'}</InlineMath>
      {' minutes. This is the quantitative reason scale-down windows for LLM replicas are long: a replica removed soon after it started wasted most of what it cost.'}
    </Prose>

    <Prose>
      {'Start-up time is set by bytes and read speed, so the fixes act on those. The same 140 GB takes 70 s at 2 GB/s and 14 s at 10 GB/s. Keeping weights on local NVMe disks of every GPU node, pre-pulling images, and keeping a warm pool of idle nodes each remove one phase. A shared network volume avoids a separate download per pod, but its read rate still bounds the load: at 0.8 GB/s it is the 175-second bar above. Research systems such as ServerlessLLM (OSDI 2024) go further with a loading-optimised checkpoint format and multi-tier local storage.'}
    </Prose>

    <Alias id="6-visual-walkthrough" />
    <H2>{'6. Headroom has to cover the ramp during the lag'}</H2>

    <Prose>
      {'We can now say exactly when a reactive rule is too late. It sees demand one scrape late, then waits the load time '}<InlineMath>{'L'}</InlineMath>
      {' for the new replica. Suppose demand climbs at '}<InlineMath>{'r'}</InlineMath>{' k tok/s per minute and the fleet currently has headroom '}<InlineMath>{'h = N\\mu - \\lambda'}</InlineMath>
      {'. The headroom lasts '}<InlineMath>{'h/r'}</InlineMath>{' minutes; with a one-minute observation delay, no demand goes unserved only if'}
    </Prose>

    <Eq label="Lag condition">{'L + 1 \\le \\frac{h}{r}'}</Eq>

    <Prose>
      {'Our constructed service sees users arrive together at 09:00 each day: on day 3, before random variation, demand climbs from 5.94 to 12.96 k tok/s in twelve minutes, 0.585 per minute. At 5.94 the rule keeps 6 replicas, 9.0 k tok/s of capacity, so the headroom of 3.06 lasts 5.2 minutes. A five-minute load plus one minute of delay is six minutes: the reactive fleet falls short before its new replicas arrive. More headroom (a lower '}<InlineMath>{'\\rho'}</InlineMath>{') buys time at the cost of more idle GPUs all day. The alternative is to request replicas for the demand expected when they will be Ready.'}
    </Prose>

    <H3>{'Forecast the demand at the ready time'}</H3>

    <Prose>
      {'A daily pattern repeats, so yesterday’s 09:00 says a lot about today’s. '}<strong>{'Holt–Winters'}</strong>
      {' exponential smoothing keeps three running estimates: a level '}<InlineMath>{'\\ell'}</InlineMath>{' (the typical demand now, with the daily pattern removed), a trend '}<InlineMath>{'b'}</InlineMath>
      {' (how much the level changes per minute) and a seasonal offset '}<InlineMath>{'s'}</InlineMath>{' for each of the '}<InlineMath>{'m = 1440'}</InlineMath>
      {' minutes of the day (how far that minute usually sits above or below the level). After observing demand '}<InlineMath>{'y_t'}</InlineMath>{' at minute '}<InlineMath>{'t'}</InlineMath>{', each estimate moves part of the way towards what the new observation suggests:'}
    </Prose>

    <Eq label="Holt–Winters updates">{'\\begin{aligned} p_t &= \\ell_{t-1} + b_{t-1} \\\\ \\ell_t &= \\alpha\\,(y_t - s_{t-m}) \\\\ &\\quad + (1-\\alpha)\\,p_t \\\\ b_t &= \\beta\\,(\\ell_t - \\ell_{t-1}) \\\\ &\\quad + (1-\\beta)\\,b_{t-1} \\\\ s_t &= \\gamma\\,(y_t - p_t) \\\\ &\\quad + (1-\\gamma)\\,s_{t-m} \\end{aligned}'}</Eq>

    <Prose>
      {'Here '}<InlineMath>{'p_t'}</InlineMath>{' is where the old level and trend said we would be now. Read the second line as: the new level is a weighted average of this minute’s demand with its usual daily offset removed, and of '}<InlineMath>{'p_t'}</InlineMath>{'. The trend follows the change in level, and the seasonal offset follows how far this minute’s demand sat from '}<InlineMath>{'p_t'}</InlineMath>{'. The constants '}<InlineMath>{'\\alpha, \\beta, \\gamma'}</InlineMath>
      {' between 0 and 1 set how quickly each estimate follows new data. The forecast '}<InlineMath>{'k'}</InlineMath>{' minutes ahead adds the level, '}<InlineMath>{'k'}</InlineMath>{' steps of trend and that minute’s seasonal offset:'}
    </Prose>

    <Eq label="Forecast">{'\\begin{aligned} \\hat{y}_{t+k} &= \\ell_t + k\\,b_t \\\\ &\\quad + s_{t+k-m} \\end{aligned}'}</Eq>

    <Prose>
      {'A forecast-led policy takes, each minute, the larger of two counts: the reactive count from the latest observation, and the count section 2’s formula gives for the forecast '}<InlineMath>{'L + 1'}</InlineMath>
      {' minutes ahead, when a replica requested now would be Ready. Keeping the reactive count as a floor matters: a forecast only knows patterns it has seen.'}
    </Prose>

    <Prose>
      {'The program below is the whole simulation. '}<C>{'demand_trace()'}</C>{' builds three days of minute-by-minute demand: a daily shape with the 09:00 surge, 4% growth per day, random variation of up to 12%, and on day 3 only, an unannounced burst of 9 k tok/s from 14:20 to 15:20. '}
      <C>{'HoltWinters'}</C>{' starts from day 1 (its mean as the level, each minute’s deviation as the season) and from then on only learns from minutes that have already happened. '}
      <C>{'simulate()'}</C>{' runs a policy minute by minute: replicas that finished loading become ready, the autoscaler reads last minute’s demand, requests any shortfall at once, and removes replicas only when every recommendation in the window is lower. Both policies pay the same load time for every replica they start, and loading replicas are rented but serve nothing.'}
    </Prose>

    <Program file="fleet_model.py" />

    <Prose>
      {'The lab runs this same model in your browser on day 3, after two days of history. It asks: with the same load time and scale-down window, where does each policy fall short, and what does avoiding that cost? Solid blue is the reactive fleet’s ready capacity and dashed violet the forecast-led one, so where they coincide you see both. Rose areas are demand the reactive fleet did not cover; hatched rose areas, demand the forecast-led fleet did not cover. In the two zoomed views the dotted violet line is the forecast, drawn at the minute it was made for.'}
    </Prose>

    <FleetLab />

    <Prose>
      {'At the defaults, the 09:00 view shows the blue steps trailing the surge: the reactive fleet leaves 0.106 million tokens unserved over 4 minutes, while the forecast-led fleet, which requested its replicas for the demand it expected at their ready time, leaves none. Switch to the 14:20 burst: both fleets miss the first 5 minutes identically, 0.750 million tokens each, because the burst never happened on days 1 and 2 and the forecast cannot predict it. The reactive floor is what eventually covers it. Raise the load time and the burst shortfall grows for both policies; lower it to 1 minute and most of it disappears. A faster start is the only lever for events no one forecasts.'}
    </Prose>

    <Prose>
      {'Over the whole day the forecast-led fleet rents 188.05 GPU-hours against 185.98, 1.1% more, for 5 short minutes instead of 9. Now move the scale-down window. A longer window rents more hours, because replicas linger after each peak; a shorter one rents fewer but starts many more replicas, which is the next section’s subject. The printed results come from the Python run of the same model; the browser reproduces every setting exactly.'}
    </Prose>

    <Program file="fleet_simulation.py" />
    <Output file="fleet_simulation.py.stdout.txt" />

    <H3>{'The same forecast with statsmodels'}</H3>

    <Prose>
      {'In practice you would not write Holt–Winters yourself. The statsmodels library implements it as '}<C>{'ExponentialSmoothing'}</C>
      {'. To check that our hand-written version is the same method, give the library the same starting state ('}<C>{'initialization_method="known"'}</C>
      {' with our level, zero trend and day-1 season), the same constants with '}<C>{'optimized=False'}</C>
      {', and day 2 of the trace. Note how the names map: our '}<InlineMath>{'\\alpha, \\beta, \\gamma'}</InlineMath>{' are '}<C>{'smoothing_level'}</C>{', '}<C>{'smoothing_trend'}</C>{' and '}<C>{'smoothing_seasonal'}</C>{'.'}
    </Prose>

    <Program file="holt_winters_bridge.py" />
    <Output file="holt_winters_bridge.py.stdout.txt" />

    <Prose>
      {'Over all 1,440 one-minute-ahead forecasts of day 2 the two implementations differ by at most 3.6 × 10⁻¹⁵ k tok/s, floating-point rounding, and their forecasts past midnight agree to four decimals. The library adds what our version lacks: fitting '}<InlineMath>{'\\alpha, \\beta, \\gamma'}</InlineMath>
      {' by minimising forecast error, estimating the starting state, multiplicative seasons and damped trends. Fitting on history and checking on later data, as we did by scoring day 3 only, keeps the comparison honest.'}
    </Prose>

    <H3>{'The real hour, replayed'}</H3>

    <Prose>
      {'The constructed days let us repeat a pattern; the Azure hour tests the reactive rule on demand nobody designed. One hour is too short for a daily forecast, so we replay only the reactive policy, starting with the 4 replicas the first minute needs.'}
    </Prose>

    <Program file="trace_replay.py" />
    <Output file="trace_replay.py.stdout.txt" />

    <Prose>
      {'With a 5-minute load and a 10-minute window, 0.416 million tokens go unserved over 6 minutes; with a 1-minute load only 0.101, and with 10 minutes 1.002. The rented GPU-hours do not change with load time in this model, because the autoscaler requests replicas at the same moments whatever the load time; a slow start changes how much of that rented time is useless. The window, by contrast, changes the rent: 8.68 GPU-hours with a 10-minute window against 6.93 with none, which also starts 19 replicas in one hour instead of 8.'}
    </Prose>

    <Alias id="7-decision-matrix" />
    <H2>{'7. Flapping: when replicas leave too soon'}</H2>

    <Prose>
      {'A fleet '}<strong>{'flaps'}</strong>
      {' when it adds a replica, removes it a few minutes later, and adds it again. Demand that hovers near a replica boundary is enough: random variation pushes the recommendation across the boundary and back. The drawing holds everything fixed except the scale-down window and shows two hours of day 3 around noon, with the reactive policy and a five-minute load. Amber triangles mark each replica start, and the dashed amber line counts every rented replica, including those still loading.'}
    </Prose>

    <FlapFigure />

    <Prose>
      {'With no window (upper panel) the fleet starts 22 replicas in two hours. Most are removed again before their five-minute load finishes, so they never appear as blue ready capacity: they show only in the dashed amber line of rented capacity, GPUs paid for and never used. The few that do arrive come after the wobble that triggered them. With a 30-minute window (lower panel) the capacity holds at the level of the recent highs and no replica starts at all. Over the whole of day 3 the reactive fleet without a window starts 170 replicas and still leaves more demand unserved (1.781 million tokens) than with a 30-minute window (0.856), because a replica removed a minute ago is five minutes away when the next wobble arrives.'}
    </Prose>

    <Prose>
      {'The window is a real trade, not a free fix: in this model no window rents 169.65 GPU-hours on day 3 and a 30-minute window 185.98. Production costs that the model leaves out push toward longer windows: every start re-reads the weights from storage, may need a new node, and discards the replica’s prefix cache. Section 5’s overhead rule gives a floor for the window; the observed length of demand dips gives a ceiling beyond which extra hours buy nothing.'}
    </Prose>

    <Alias id="8-what-scales-and-what-doesn-t" />
    <H2>{'8. Spot replicas and draining'}</H2>

    <Prose>
      {'Clouds sell spare GPUs at a discount as '}<strong>{'spot'}</strong>{' (or preemptible) capacity, which the provider can reclaim when it needs the machine back. The warning is short and differs by provider: AWS issues an interruption notice two minutes before stopping a spot instance; Azure evicts spot VMs with 30 seconds’ notice; Google Cloud lets you choose a notice of 0 (the default) or 120 seconds, followed by a best-effort shutdown of up to 30 seconds. A replica has only that long to deal with the requests it is serving.'}
    </Prose>

    <Prose>
      {'The lab asks which of a replica’s in-flight requests survive the notice. When it arrives, the replica leaves the load balancer so no new request reaches it. Each request keeps generating at 30 tokens per second; one that would finish before the deadline (the notice minus a 5-second margin, dashed) completes in place. Any other request must start again on another replica, which recomputes its prompt and the tokens already generated.'}
    </Prose>

    <DrainLab />

    <Prose>
      {'With 120 seconds, five of the six requests finish and only E, which needs 150 seconds, moves, costing 3,500 tokens of recomputation. With 30 seconds only A and F finish; four requests move and 10,000 tokens are recomputed elsewhere, at the moment the fleet has also lost a replica. Most engines cannot move a request in the middle of generation, so “move” means the request fails and a client or gateway retries it. Retries should be bounded, as Google’s SRE book recommends for overload in general, so that a lost replica does not multiply its load onto the others.'}
    </Prose>

    <Program file="spot_drain.py" />
    <Output file="spot_drain.py.stdout.txt" />

    <Prose>
      {'The economics favour spot for burst capacity. The fleet’s hourly price is '}<InlineMath>{'N_{\\text{od}}\\,c_{\\text{od}} + N_{\\text{spot}}\\,c_{\\text{spot}}'}</InlineMath>
      {', with '}<InlineMath>{'N'}</InlineMath>{' replicas of each kind at hourly prices '}<InlineMath>{'c'}</InlineMath>{'. With assumed prices of $6.00 on demand and $2.50 spot, eight on-demand replicas cost $48.00 per hour and four of each $34.00. If each spot replica is interrupted 0.05 times per hour and a replacement rents 6 minutes of loading, the expected reloads add only $0.05 per hour. The price is rarely the obstacle; latency is. Keep enough on-demand replicas to meet the SLO on their own, place spot replicas on top, and treat a spot loss as a scale-down that the autoscaler must refill.'}
    </Prose>

    <Alias id="9-failure-modes-and-gotchas" />
    <H2>{'9. What more replicas do not fix'}</H2>

    <Prose>
      {'Replicas add throughput: twice the replicas serve about twice the tokens per second, as long as the load balancer spreads requests evenly. They do not make any single answer faster. Each decode step reads the model’s weights from GPU memory, so one sequence’s token rate is bounded by memory bandwidth: about 2,039 GB/s on an A100 80GB SXM and 3.35 TB/s on an H100 SXM, according to NVIDIA’s data sheets. If per-token latency is the problem, the levers are inside the replica: a smaller or quantized model, '}
      <a href={lesson('speculative-decoding')}>{'speculative decoding'}</a>
      {', or splitting one replica across more GPUs with tensor parallelism so their bandwidth adds up. Section 2’s '}<InlineMath>{'\\mu'}</InlineMath>
      {' should be measured at the latency target for exactly this reason.'}
    </Prose>

    <Prose>
      {'Start-up time does not shrink with fleet size either; only the storage path and warm pools change it (section 5). And the autoscaler cannot create GPUs the provider will not supply, which section 11 returns to.'}
    </Prose>

    <Alias id="10-primary-sources" />
    <H2>{'10. The same rules in Kubernetes, KEDA, Knative and Ray Serve'}</H2>

    <Prose>
      {'Everything so far maps onto settings of ordinary tools. Here is an HPA for a vLLM Deployment that scales on waiting requests. Kubernetes cannot read Prometheus directly, so a metrics adapter (such as Prometheus Adapter) must publish '}<C>{'vllm:num_requests_waiting'}</C>{' as an external metric.'}
    </Prose>

    <Program file="vllm-hpa.yaml" language="yaml" />

    <Prose>
      {'Read it against our model. '}<C>{'averageValue: "5"'}</C>{' is the target per replica in the rule '}<InlineMath>{'\\lceil N x / x^{*} \\rceil'}</InlineMath>{'. '}
      <C>{'minReplicas: 2'}</C>{' is '}<C>{'MIN_REPLICAS'}</C>{', a warm floor so that the first request of the day does not wait a full start. '}
      <C>{'scaleDown.stabilizationWindowSeconds: 1800'}</C>{' is our 30-minute window, and the scale-up policy of 4 pods per 60 seconds is a rate limit like the one practice task 8 asks you to add. KEDA expresses the same thing as a '}<C>{'ScaledObject'}</C>
      {' that queries Prometheus itself and creates the HPA:'}
    </Prose>

    <Program file="keda-scaledobject.yaml" language="yaml" />

    <Prose>
      {'Two KEDA defaults deserve care. '}<C>{'minReplicaCount'}</C>{' defaults to 0, which scales an idle service to zero replicas, so the next request waits a whole cold start; set 2 for an interactive service. And KEDA’s '}<C>{'cooldownPeriod'}</C>
      {' (300 s by default) applies only to scaling down to zero; between 1 and N replicas the HPA’s '}<C>{'behavior'}</C>{' fields decide, set under '}<C>{'advanced.horizontalPodAutoscalerConfig'}</C>{'. The HPA itself can now scale to zero on object or external metrics: the feature is beta and enabled by default since Kubernetes 1.37.'}
    </Prose>

    <LessonTable caption="The model's settings in four autoscalers"
      headers={['In this lesson', 'Kubernetes HPA', 'KEDA', 'Ray Serve']}
      rows={[
        ['target per replica', <C>averageValue</C>, <><C>threshold</C>{' of the trigger'}</>, <><C>target_ongoing_requests</C>{', default 2'}</>],
        ['how often it decides', 'controller sync, 15 s', <><C>pollingInterval</C>{', 30 s'}</>, <><C>metrics_interval_s</C>{', 10 s'}</>],
        ['scale-down window', <><C>scaleDown</C>{' '}<C>stabilizationWindowSeconds</C>{', 300 s'}</>, 'the behavior of the HPA it creates', <><C>downscale_delay_s</C>{', 600 s'}</>],
        ['scale-up delay', <><C>scaleUp</C>{' '}<C>stabilizationWindowSeconds</C>{', 0 s'}</>, 'the behavior of the HPA it creates', <><C>upscale_delay_s</C>{', 30 s'}</>],
        ['warm floor', <C>minReplicas</C>, <><C>minReplicaCount</C>{', default 0'}</>, <><C>min_replicas</C>{', default 1'}</>],
      ]} />

    <Prose>
      {'Knative Serving’s autoscaler works on request concurrency with two windows: a 60-second stable window and, when concurrency exceeds 200% of what current replicas can handle, a panic mode that looks at a window 10% as long, scales up quickly and refuses to scale down until it calms. That is our asymmetry built into one tool. In Ray Serve, to react faster you lower '}<C>{'upscale_delay_s'}</C>{' (for example to 0) and to remove replicas more cautiously you raise '}<C>{'downscale_delay_s'}</C>{'.'}
    </Prose>

    <H2>{'11. Deeper: failures that only appear in production'}</H2>

    <Prose>
      {'This branch collects problems the simulation leaves out. Each one has a symptom you can watch for.'}
    </Prose>

    <Prose>
      <strong>{'Capacity you cannot get. '}</strong>
      {'Cloud accounts have GPU quotas per region, and a region can simply have no GPUs of the requested type. The autoscaler then raises the replica count, but pods stay Pending and the node autoscaler reports failures to provision. Watch the number of Pending pods and node-provisioning errors, not just the replica count, and raise quotas before a planned peak. Spreading across regions or GPU types helps only if the load balancer can send traffic there.'}
    </Prose>

    <Prose>
      <strong>{'Stale signals. '}</strong>
      {'A saturation that starts just after a scrape waits up to one scrape interval, then up to one decision period, before any replica is requested: up to 75 seconds with a 1-minute scrape and a 15-second HPA sync, before the start-up time even begins. Shorter scrape intervals cost more storage and query load; the lag condition in section 6 tells you whether the seconds matter.'}
    </Prose>

    <Prose>
      <strong>{'A forecast that has drifted. '}</strong>
      {'Holt–Winters learns the pattern it has seen. A product launch or a new time zone of users changes the pattern, and the forecast lags for days while its seasonal offsets catch up. The reactive floor in our policy is what protects against this; never run a forecast without it.'}
    </Prose>

    <Prose>
      <strong>{'The wrong capacity per replica. '}</strong>
      {'Every count above divides by '}<InlineMath>{'\\mu'}</InlineMath>
      {'. If prompts grow longer than the load test assumed, each replica serves fewer tokens at the latency target and the fleet runs hot while every target looks met. Re-run the load test when the traffic mix or the model changes, and alert when time to first token rises while waiting requests stay within target.'}
    </Prose>

    <Prose>
      <strong>{'Neighbours sharing a GPU or node. '}</strong>
      {'When other workloads share the GPU (through MPS or time-slicing) or the node’s storage and network, they slow the replica without appearing in its own metrics. The autoscaler sees slower service, adds replicas onto the same crowded nodes, and the problem persists. Dedicate GPU nodes to the inference workload with taints and tolerations, or keep heavy neighbours apart with anti-affinity rules.'}
    </Prose>

    <H2>{'12. Choosing a policy'}</H2>

    <Prose>
      {'No single policy suits every service. The table pairs common situations with the policy the lesson’s mechanisms suggest and the reason.'}
    </Prose>

    <LessonTable caption="Which policy for which workload"
      headers={['Workload', 'Policy', 'Reason']}
      rows={[
        ['Interactive chat with a tight TTFT SLO', 'warm floor sized for the overnight trough, reactive scale-up on waiting requests, long scale-down window', 'a cold start from zero breaks the SLO; scale-ups must not wait for user-visible latency'],
        ['API with a strong daily pattern', 'forecast-led requests with a reactive floor', 'the ramp is predictable, so replicas can be Ready when it arrives (section 6)'],
        ['Steady internal workload', 'reactive with a long window', 'no pattern to forecast; the window prevents flapping'],
        ['Overnight batch or offline jobs', 'queue-driven scaling, possibly to zero, on spot', 'latency does not matter; interrupted work can be retried'],
        ['Bursts above a steady base', 'on-demand base for the SLO, spot replicas on top', 'spot is cheap but can disappear with 0 to 120 seconds’ notice (section 8)'],
      ]} />

    <H2>{'13. Summary'}</H2>

    <Prose>
      {'An autoscaler turns a measurement into a replica count, and the count into GPUs that take minutes to become useful. Capacity is best counted in tokens per second at the service’s real mix, with headroom because waiting grows steeply near full utilisation. GPU utilisation saturates at light load, so waiting requests, KV-cache usage and time to first token are the signals that show remaining room. The HPA rule scales the count in proportion to the metric, ignores small ratios, and scales down only when the whole stabilization window agrees.'}
    </Prose>

    <Prose>
      {'Every start costs its load time, so a reactive fleet is late whenever demand climbs faster than its headroom lasts; a forecast for the ready time removes that lag for patterns that repeat, while only faster starts help with surprises. Short scale-down windows save rented hours but cause flapping. Spot capacity is cheap but must be drained within its notice. Back at the opening hour of real traffic, you can now say how many replicas each minute needed, which signal would have shown the climb, and how early each replica had to be requested.'}
    </Prose>

    <Alias id="11-self-check-exercises" />
    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <H2>{'14. Independent practice'}</H2>

      <Prose>
        {'Tasks 1–5 and 8 belong to the first pass. Each task uses its own numbers; open a hint or the solution only after trying.'}
      </Prose>

      <Exercise title="1. Size a fleet and lose a replica"
        hint="Divide demand by the planned rate per replica, round up, then divide demand by the capacity that is left."
        solution={<Prose>{'The planned rate is 1.6 × 0.7 = 1.12 k tok/s, so '}<InlineMath>{'\\lceil 10.4/1.12 \\rceil = \\lceil 9.29 \\rceil = 10'}</InlineMath>{' replicas, running at 10.4/16 = 0.65 utilisation. With one replica lost, 9 × 1.6 = 14.4 k tok/s remain and utilisation rises to 0.72, still below 0.8, so the fleet survives one failure without breaching the limit. Rounding down to 9 would plan each replica at 72% from the start and leave no room for a failure.'}</Prose>}>
        <Prose>{'A replica serves μ = 1.6 k tok/s at its latency target, and you plan for ρ = 0.7. Demand is 10.4 k tok/s. How many replicas do you need, and at what utilisation do they run? If one replica fails, does utilisation stay below 0.8?'}</Prose>
      </Exercise>

      <Exercise title="2. Step the HPA rule by hand"
        hint="Compute the ratio metric/target first; compare it with 1 ± 0.1 before multiplying."
        solution={<Prose>{'The ratio is 7.4/5 = 1.48, outside the tolerance, so the HPA asks for '}<InlineMath>{'\\lceil 6 \\times 1.48 \\rceil = \\lceil 8.88 \\rceil = 9'}</InlineMath>{' (within the default rate limit of doubling). With 9 replicas at 5.4 the ratio is 1.08, inside the 10% tolerance: no change. At 2.0 the raw recommendation is '}<InlineMath>{'\\lceil 9 \\times 0.4 \\rceil = 4'}</InlineMath>{', but the 300-second window still contains the earlier recommendation of 9, so the count stays at 9 until 9 leaves the window and only lower recommendations remain.'}</Prose>}>
        <Prose>{'An HPA targets 5 waiting requests per replica with the default 10% tolerance and a 300-second scale-down window. Six replicas report an average of 7.4. What does it do? A minute later 9 replicas report 5.4, and a minute after that 2.0. What happens at each step?'}</Prose>
      </Exercise>

      <Exercise title="3. Set a minimum serving time"
        hint="Solve load ÷ (load + serve) ≤ 0.08 for the serving time."
        solution={<Prose>{'From '}<InlineMath>{'4/(4 + S) \\le 0.08'}</InlineMath>{' we get '}<InlineMath>{'S \\ge 4(1-0.08)/0.08 = 46'}</InlineMath>{' minutes. A scale-down window shorter than 46 minutes can remove replicas before they meet the limit; a longer window holds idle replicas longer after each peak. The window is chosen between this floor and the length of the demand dips you expect.'}</Prose>}>
        <Prose>{'Your replicas take 4 minutes from request to Ready. You want start-up to be at most 8% of each replica’s rented time. How long must a replica serve before removal, and what does that suggest for the scale-down window?'}</Prose>
      </Exercise>

      <Exercise title="4. Will a reactive fleet keep up with this ramp?"
        hint="Find N, then the headroom h = Nμ − λ, then compare h/r with L + 1."
        solution={<Prose>{'At ρ = 0.75: '}<InlineMath>{'\\lceil 6.6/1.125 \\rceil = 6'}</InlineMath>{' replicas give 9.0 k tok/s, headroom 2.4, which lasts 2.4/0.45 = 5.33 minutes. With one minute of observation delay, the load time may be at most 4 whole minutes. At ρ = 0.6: '}<InlineMath>{'\\lceil 6.6/0.9 \\rceil = 8'}</InlineMath>{' replicas give 12.0, headroom 5.4, lasting 12 minutes, so loads up to 11 minutes keep up; the price is two extra replicas all the time. A forecast that requests replicas before the ramp keeps ρ = 0.75 and still meets it.'}</Prose>}>
        <Prose>{'Demand is 6.6 k tok/s and starts climbing by 0.45 k tok/s per minute. Replicas serve μ = 1.5. Using the lag condition with one minute of observation delay, what is the longest load time a reactive fleet planned at ρ = 0.75 can tolerate? What if you plan at ρ = 0.6 instead?'}</Prose>
      </Exercise>

      <Exercise title="5. Drain within a 30-second notice"
        hint="Remaining seconds = remaining tokens / 40. Compare with 30 − 3."
        solution={<Prose>{'P needs 12.5 s and R 2.25 s: both finish before the 27-second deadline. Q needs 30 s and S 50 s: they move, recomputing 300 + 50 = 350 and 700 + 300 = 1,000 tokens, 1,350 in total. Q shows why the margin matters: it would finish exactly at the reclaim time, with no time to flush its last tokens or leave the load balancer.'}</Prose>}>
        <Prose>{'A spot replica receives a 30-second notice. It generates 40 tokens per second per request and keeps a 3-second margin. In flight are P (900 prompt tokens, 200 generated, 500 still to generate), Q (300, 50, 1,200), R (1,600, 900, 90) and S (700, 300, 2,000). Which finish in place, and how many tokens must be recomputed elsewhere?'}</Prose>
      </Exercise>

      <Exercise title="6. When would spot stop paying?"
        hint="Write the spot fleet's hourly cost as price plus (interruptions per hour × cost of one interruption) and set it equal to the on-demand cost."
        solution={<Prose>{'On demand costs 10 × 5.20 = $52.00 per hour; spot costs 10 × 2.10 = $21.00 before interruptions. One interruption rents 8/60 hour of on-demand loading, $0.6933. Spot stays cheaper while '}<InlineMath>{'21 + 10\\,p \\times 0.6933 < 52'}</InlineMath>{', that is '}<InlineMath>{'p < 4.47'}</InlineMath>{' interruptions per replica-hour, one every 13 minutes. At p = 0.1 the spot fleet costs $21.69 per hour. Price alone almost never rules spot out; the real limits are the lost requests during each notice and whether spot GPUs are available when you need them.'}</Prose>}>
        <Prose>{'Ten replicas cost $5.20 per hour each on demand or $2.10 on spot. Each interruption is replaced by an on-demand replica that rents 8 minutes of loading before it serves. At what interruption rate per replica-hour does a spot fleet cost as much as an on-demand one? What is its hourly cost at 0.1 interruptions per replica-hour?'}</Prose>
      </Exercise>

      <Exercise title="7. Diagnose a flapping fleet"
        hint="With window W, the count may only fall to the highest recommendation of the last W + 1 minutes."
        solution={<Prose>{'With no window the count follows each recommendation: it rises to 7 at minutes 2, 5 and 8 and falls back to 6 in between, so 3 replicas are started, each removed one minute later, long before its load finishes. With a 2-minute window the count rises to 7 at minute 2 and the window always contains a 7 afterwards (minutes 5 and 8 refresh it), so it never falls: 1 start. The diagnosis is a window shorter than the gap between demand wobbles; the fix is a window longer than that gap and at least the floor from task 3.'}</Prose>}>
        <Prose>{'A reactive autoscaler produces one recommendation per minute: 6, 6, 7, 6, 6, 7, 6, 6, 7, 6. It starts with 6 replicas and has no scale-down window. How many replicas does it start? How many with a 2-minute window (the count may fall only to the highest recommendation of the current and previous two minutes)?'}</Prose>
      </Exercise>

      <Exercise title="8. Implement a scale-up rate limit"
        hint="Only the scale-up branch changes: request min(limit, desired − total) replicas. Trace minute 3 by hand first: the observation is 6.5 from minute 2."
        solution={<>
          <Prose>{'Change one line of '}<C>{'simulate()'}</C>{':'}</Prose>
          <CodeBlock language="python" filename="rate_limited_scale_up.py">{`        if desired > total:
            loading += [t + load_minutes] * min(up_limit, desired - total)`}</CodeBlock>
          <Prose>{'Minute by minute (desired, ready, loading): 0 (2, 2, 0); 1 (2, 2, 0); 2 (2, 2, 0) with 3.5 k tok/s unserved, because the jump to 6.5 is first observed at minute 3; 3 (6, 2, 2) with 4.0 unserved; 4 (7, 2, 4) with 4.0 unserved; 5 (7, 4, 3) with 1.0 unserved; 6 (7, 6, 1); 7 (7, 7, 0). Without the limit the fleet would have 6 replicas ready at minute 5 and no shortfall after minute 4; the limit costs one more short minute and 1.0 k tok/s·min of demand. Rate limits protect the cluster and quota from a runaway metric; they trade speed for that protection.'}</Prose>
        </>}>
        <Prose>{'Copy '}<C>{'fleet_model.py'}</C>{' and give '}<C>{'simulate()'}</C>{' a parameter '}<C>{'up_limit'}</C>{' so that at most that many replicas are requested per minute. Run it with demand [2.0, 2.0, 6.5, 7.0, 7.0, 7.0, 7.0, 3.0], a 2-minute load, no window, 2 initial replicas and '}<C>{'up_limit = 2'}</C>{'. Reproduce the desired, ready and loading counts and the unserved demand for every minute, and compare with no limit.'}</Prose>
      </Exercise>

      <Exercise title="9. Choose signals for a long-prompt service"
        hint="Which phase dominates TTFT when prompts are long, and does it fill the waiting queue?"
        solution={<Prose>{'Long prompts make prefill expensive: a few 30,000-token prompts can occupy the GPU and push TTFT up while few requests wait and KV usage, measured per block in use, looks moderate. A rule on waiting requests alone would not react. Add TTFT p99 as an independent scale-up condition, measure μ with the long-prompt mix, and consider chunked prefill so one long prompt cannot stall decoding for everyone else. A good answer names the signal that breaches, explains why the others stay low, and changes both the rule and the capacity estimate.'}</Prose>}>
        <Prose>{'A document-analysis service receives few requests, but each carries a 30,000-token prompt. Its TTFT p99 breaches the SLO while waiting requests stay below target and KV usage sits at 0.6. Explain why, and change the scaling rule.'}</Prose>
      </Exercise>
    </section>

    <H2>{'15. Further learning, references and next steps'}</H2>

    <section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning" data-lesson-resource-list="">
      <H3>{'Further learning'}</H3>
      <ul>
        <li><a href="https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/">{'Kubernetes, Horizontal Pod Autoscaling'}</a>{' (documentation, intermediate): the algorithm, tolerance, stabilization windows and the default behavior block worked through in section 5. Read the “Algorithm details” and “Configurable scaling behavior” parts alongside '}<C>{'hpa_rule.py'}</C>{'.'}</li>
        <li><a href="https://otexts.com/fpp3/holt-winters.html">{'Hyndman and Athanasopoulos, Forecasting: Principles and Practice, section 8.3'}</a>{' (free online textbook): Holt–Winters additive and multiplicative methods with worked examples, a fuller treatment of section 6’s equations and of how the constants are fitted.'}</li>
        <li><a href="https://sre.google/sre-book/handling-overload/">{'Google SRE book, Handling Overload'}</a>{' (book chapter, intermediate): measuring capacity in resources rather than request counts, client-side throttling and retry budgets; useful background for section 8’s retries.'}</li>
        <li><a href="https://www.usenix.org/conference/osdi24/presentation/fu">{'Fu et al., ServerlessLLM (OSDI 2024)'}</a>{' (research paper, advanced): checkpoint formats and multi-tier local storage that cut model start-up time, the lever section 6 shows matters most for unforecast bursts.'}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--references" data-lesson-ending="references" data-lesson-resource-list="">
      <H3>{'Technical references'}</H3>
      <ul>
        <li><a href="https://keda.sh/docs/latest/reference/scaledobject-spec/">{'KEDA ScaledObject specification'}</a>{' and '}<a href="https://keda.sh/docs/latest/scalers/prometheus/">{'Prometheus scaler'}</a>{' (version 2.21, read 8 December 2026): by default '}<C>{'pollingInterval'}</C>{' 30 s, '}<C>{'cooldownPeriod'}</C>{' 300 s for scaling to zero only, '}<C>{'minReplicaCount'}</C>{' 0 and '}<C>{'maxReplicaCount'}</C>{' 100; average-value targets; HPA behavior passed through.'}</li>
        <li><a href="https://knative.dev/docs/serving/autoscaling/kpa-specific/">{'Knative, Additional autoscaling configuration for KPA'}</a>{': 60-second stable window, panic window 10% of it, panic threshold 200%, no scale-down in panic mode.'}</li>
        <li><a href="https://docs.ray.io/en/latest/serve/advanced-guides/advanced-autoscaling.html">{'Ray Serve, Advanced autoscaling'}</a>{': by default '}<C>{'target_ongoing_requests'}</C>{' 2, '}<C>{'upscale_delay_s'}</C>{' 30, '}<C>{'downscale_delay_s'}</C>{' 600 and '}<C>{'metrics_interval_s'}</C>{' 10.'}</li>
        <li><a href="https://docs.vllm.ai/en/latest/usage/metrics.html">{'vLLM production metrics'}</a>{': '}<C>{'vllm:num_requests_waiting'}</C>{', '}<C>{'vllm:num_requests_running'}</C>{', '}<C>{'vllm:kv_cache_usage_perc'}</C>{' and '}<C>{'vllm:time_to_first_token_seconds'}</C>{'.'}</li>
        <li><a href="https://docs.nvidia.com/deploy/nvml-api/api/structnvmlUtilization__t.html">{'NVIDIA NVML utilization structure'}</a>{': GPU utilisation is the percent of the sample period in which one or more kernels was executing. '}<a href="https://www.nvidia.com/en-us/data-center/h100/">{'H100'}</a>{' and '}<a href="https://www.nvidia.com/en-us/data-center/a100/">{'A100'}</a>{' data sheets: memory bandwidth figures in section 9.'}</li>
        <li><a href="https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/spot-instance-termination-notices.html">{'AWS spot interruption notices'}</a>{', '}<a href="https://learn.microsoft.com/en-us/azure/virtual-machines/spot-vms">{'Azure Spot Virtual Machines'}</a>{' and '}<a href="https://docs.cloud.google.com/compute/docs/instances/spot">{'Google Cloud Spot VMs'}</a>{': two minutes, 30 seconds, and a configurable 0 or 120 seconds plus up to 30 seconds of shutdown.'}</li>
        <li><a href="https://kubernetes.io/docs/concepts/cluster-administration/node-autoscaling/">{'Kubernetes, Node autoscaling'}</a>{': unschedulable pods trigger node provisioning; consolidation removes under-used nodes.'}</li>
        <li><a href="https://github.com/Azure/AzurePublicDataset/blob/master/AzureLLMInferenceDataset2023.md">{'Azure LLM inference trace 2023'}</a>{' ('}<a href="https://creativecommons.org/licenses/by/4.0/">{'CC BY 4.0'}</a>{'; '}<a href={BASE + 'AZURE-DATA-LICENSE.txt'}>{'licence text'}</a>{'), described in Patel et al., Splitwise (ISCA 2024): the one-hour conversation sample replayed in sections 1 and 6.'}</li>
        <li><a href="https://www.statsmodels.org/stable/generated/statsmodels.tsa.holtwinters.ExponentialSmoothing.html">{'statsmodels '}<C>{'ExponentialSmoothing'}</C></a>{': known initialisation and fixed smoothing constants used in the bridge program (run with statsmodels 0.14.6).'}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
      <H3>{'Readiness and next step'}</H3>
      <Prose>
        {'You are ready to move on when you can turn a token demand into a replica count with headroom; explain why GPU utilisation is a poor scaling signal and name better ones; step the HPA rule through a tolerance and a stabilization window; compute when a reactive fleet falls behind a ramp; and decide which requests survive a spot notice. As a check, take the 09:00 surge from section 6 with ρ = 0.6 and find the longest load time that still keeps up.'}
      </Prose>
      <Prose>
        {'The next lesson, '}<a href={lesson('disaggregated-prefill-decode')}>{'Disaggregated Prefill & Decode'}</a>
        {', splits a replica into separate prefill and decode pools. Each pool then needs its own capacity, signal and autoscaling policy, which is where the tools from this lesson are applied twice.'}
      </Prose>
    </section>
  </div>;
}

export default {
  title: 'Autoscaling & GPU Resource Management',
  readTime: '75 min',
  content: () => <AutoscalingLesson />,
};
