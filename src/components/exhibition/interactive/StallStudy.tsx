import { useEffect, useRef, useState, type RefObject } from 'react';
import type { IllustrationId } from '@/components/engineering-illustrations';
import { solveSliderCrank } from '@/components/engineering-illustrations/scenes/mechanical-engineering/mechanicalTimeline';
import { MECHANICAL_LAYOUT } from '@/components/engineering-illustrations/scenes/mechanical-engineering/mechanicalConfig';
import './study.css';

type Inspect = (seconds: number) => void;
type Steps = readonly (readonly [string, number, string])[];

function StepsBar({ steps, active, choose }: { steps: Steps; active: number; choose: (index: number) => void }) {
  return (
    <>
      <div className="flex flex-wrap gap-1">
        {steps.map(([label], i) => (
          <button key={label} type="button" aria-pressed={i === active} onClick={() => choose(i)}>{label}</button>
        ))}
      </div>
      <p className="mt-2" role="status">{steps[active][2]}</p>
    </>
  );
}

const processor: Steps = [
  ['Align CPU', 2.1, 'The package sits directly over the matching socket. Check the two orange corner marks.'],
  ['Seat CPU', 2.56, 'The contacts meet the socket bed before the retaining lever closes.'],
  ['Input', 3.36, 'Follow one example input from memory into the processor.'],
  ['Process', 4.67, 'The processor follows instructions to transform that input.'],
  ['Output', 5.92, 'The result returns to memory for the next operation.'],
];
const radio: Steps = [
  ['Board', 2.9, 'A pulse starts at the microcontroller. The thin copper lines are the fixed tracks on the board.'],
  ['Transmitter', 3.92, 'The transmitter converts the data into a radio signal.'],
  ['Radio link', 4.5, 'The dotted arc illustrates propagation through the air. The bright dot represents one signal.'],
  ['Receiver', 5.2, 'The receiving antenna picks up the signal and the receiver recovers the data.'],
];

function Trace({ inspect, wireless = false }: { inspect: Inspect; wireless?: boolean }) {
  const [step, setStep] = useState(0);
  const steps = wireless ? radio : processor;
  const dots = wireless ? [[48,88],[135,66],[212,27],[292,88]] : [[175,37],[175,75],[48,75],[175,75],[302,75]];
  return (
    <>
      <svg className="study-drawing" viewBox="0 0 350 144" aria-hidden="true">
        {wireless ? <>
          <rect x="13" y="55" width="143" height="57" rx="5" fill="#244253" />
          <rect x="258" y="55" width="80" height="57" rx="5" fill="#244253" />
          <path d="M25 75H86L96 65H123M28 88H91L112 66H135M25 98H96L109 85H142M270 90H322" stroke="#dc9260" strokeWidth="2" fill="none" />
          <path d="M135 66V28M278 68V28" stroke="#f7f4ec" strokeWidth="3" />
          <path d="M135 66Q212 -12 278 66" stroke="#99e4f7" strokeWidth="2.5" strokeDasharray="4 5" fill="none" />
          <rect x="33" y="72" width="30" height="28" /><rect x="279" y="74" width="27" height="27" />
          <text x="52" y="132">PCB</text><text x="141" y="132">TX</text><text x="294" y="132">RX</text>
        </> : <>
          <path d="M39 75H311M39 81H311" stroke="#ca8550" strokeWidth="2" />
          <rect x="131" y="56" width="88" height="47" fill="#314767" stroke="#ffab4a" strokeWidth="2"/>
          <path d="M137 61h10l-10 10Z" fill="#ffab4a"/>
          <g transform={step ? 'translate(0 41)' : undefined}>
            <rect x="141" y="13" width="68" height="41" rx="3" fill="#f7f4ec" stroke="#ffc17b"/>
            <path d="M144 16h10l-10 10Z" fill="#e36300"/>
            <text x="175" y="38" style={{fill:'#101b35'}}>CPU</text>
          </g>
          <text x="48" y="126">Input</text><text x="175" y="126">Socket</text><text x="302" y="126">Output</text>
        </>}
        {(wireless || step > 1) && <circle cx={dots[step][0]} cy={dots[step][1]} r="7" fill="#ff8500" stroke="white" strokeWidth="2" />}
      </svg>
      <StepsBar steps={steps} active={step} choose={i => { setStep(i); inspect(steps[i][1]); }} />
    </>
  );
}

const gripSteps: Steps = [
  ['Pickup', 1.6, 'The open jaws descend over the part.'],
  ['Contact', 2.28, 'The jaws have closed on the part. The lift begins at 2.40 seconds.'],
  ['Transfer', 3.3, 'The gripper holds the part above the work surface during transfer.'],
  ['Release', 5.38, 'The part rests on the receiving surface as the jaws open.'],
];

function Gripper({ inspect, reduced }: { inspect: Inspect; reduced: boolean }) {
  const [time, setTime] = useState(1.6);
  const [playing, setPlaying] = useState(false);
  const frame = useRef(0);
  const u = (a: number, b: number) => Math.max(0, Math.min(1, (time - a) / (b - a)));
  const x = 60 + 230 * u(2.76, 3.7);
  const y = 84 - 46 * (1 - u(1.6, 2.02) + u(2.4, 2.76) - u(4.02, 4.82));
  const gap = 14 + 10 * (1 - u(2.02, 2.28) + u(5.1, 5.38));
  const active = time < 2.28 ? 0 : time < 2.4 ? 1 : time < 5.1 ? 2 : 3;

  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  function stop() {
    cancelAnimationFrame(frame.current);
    setPlaying(false);
  }
  function seek(t: number) {
    setTime(t);
    inspect(t);
  }
  function replay() {
    stop();
    const start = performance.now();
    setPlaying(true);
    function tick(now: number) {
      const t = Math.min(5.38, 1.6 + Math.max(0, now - start) / 2000);
      seek(t);
      if (t < 5.38) frame.current = requestAnimationFrame(tick);
      else setPlaying(false);
    }
    frame.current = requestAnimationFrame(tick);
  }
  return (
    <>
      <svg className="study-drawing" viewBox="0 0 350 144" aria-hidden="true">
        <path d="M60 88V38H290V88" stroke="#7284a2" strokeDasharray="3 5" fill="none"/>
        <path d="M14 98H106M244 98H336" stroke="#dce3ef" strokeWidth="5"/>
        <rect x={x-14} y={time < 2.28 ? 72 : y-12} width="28" height="24" fill="#ffac53" />
        <path d={'M'+x+' 0V'+(y-23)+'m-'+gap+' 32v-32h'+gap*2+'v32'} fill="none" stroke={active === 1 ? '#ff8500' : '#dce3ef'} strokeWidth="4" />
        <text x="60" y="129">Pickup</text><text x="175" y="129">{time.toFixed(2)} s</text><text x="290" y="129">Release</text>
      </svg>
      <StepsBar steps={gripSteps} active={active} choose={i => { stop(); seek(gripSteps[i][1]); }} />
      <input aria-label="Gripper position in seconds" type="range" min={1.6} max={5.38} step={0.01} value={time}
        onChange={e => { stop(); seek(e.target.valueAsNumber); }} />
      {!reduced && <button type="button" onClick={playing ? stop : replay}>{playing ? 'Pause' : 'Replay at ½ speed'}</button>}
    </>
  );
}

function Gear({ teeth, angle, x }: { teeth: number; angle: number; x: number }) {
  const radius = teeth * 1.65;
  return (
    <g transform={'translate('+x+' 87) rotate('+angle+')'} fill="#7c92ae">
      {Array.from({length: teeth}, (_, i) => <rect key={i} x="-2.6" y={-radius-3} width="5.2" height="7" transform={'rotate('+(i*360/teeth)+')'} />)}
      <circle r={radius-2.5}/><circle r={radius-10} fill="#22324f"/><circle r="6" fill="#dbe6f7"/>
      <path d={'M0 -5V-'+(radius-2)} stroke="#ffac53" strokeWidth="4"/>
    </g>
  );
}

function Crank({ inspect }: { inspect: Inspect }) {
  const [angle, setAngle] = useState(0);
  const { pinY, pinZ, pistonPinY } = solveSliderCrank(angle * Math.PI / 180);
  const { gears, crankRadius, rodLength, crankCenterY } = MECHANICAL_LAYOUT;
  const track = 115 - (pistonPinY - crankCenterY) * 150;
  const pin = [70 + pinZ * 150, 115 - (pinY - crankCenterY) * 150];
  const down = Math.round(100 * (crankCenterY + rodLength + crankRadius - pistonPinY) / (2 * crankRadius));
  return (
    <>
      <svg className="study-drawing" viewBox="0 0 350 154" aria-hidden="true">
        <path d="M43 8V91M97 8V91" stroke="#8b9cb7" strokeWidth="4"/>
        <circle cx="70" cy="115" r={crankRadius*150} fill="none" stroke="#8b9cb7" strokeDasharray="3 4"/>
        <rect x="47" y={track-12} width="46" height="23" fill="#e6edf4"/>
        <line x1="70" y1={track} x2={pin[0]} y2={pin[1]} stroke="#a5b6ce" strokeWidth="7"/>
        <line x1="70" y1="115" x2={pin[0]} y2={pin[1]} stroke="#ffac53" strokeWidth="8"/>
        <circle cx={pin[0]} cy={pin[1]} r="4" fill="white"/>
        <Gear x={202} teeth={gears.teethA} angle={angle}/>
        <Gear x={202 + (gears.teethA + gears.teethB)*1.65} teeth={gears.teethB} angle={-angle*gears.teethA/gears.teethB}/>
        <text x="236" y="25">{gears.teethA} / {gears.teethB} teeth</text>
      </svg>
      <label>Crank angle {angle}° · Piston {down}% down
        <input type="range" min="0" max="360" value={angle} onChange={e => {
          const degrees = e.target.valueAsNumber;
          setAngle(degrees);
          // Invert the four-revolution cosine easing for the second turn.
          inspect(2.1 + 4.25 * Math.acos(1 - (360 + degrees) / 720) / Math.PI);
        }} />
      </label>
    </>
  );
}

function Bridge({ inspect }: { inspect: Inspect }) {
  const [progress, setProgress] = useState(100);
  const [load, setLoad] = useState(false);
  const stage = progress < 25 ? 'Supports' : progress < 48 ? 'Pylons' : progress < 75 ? 'Deck' : progress < 100 ? 'Cables' : 'Complete';
  return (
    <>
      <svg className="study-drawing" viewBox="0 0 350 142" aria-hidden="true">
        <path d="M12 115H338" stroke="#678699" strokeWidth="3" />
        {[92,258].map(x => <g key={x}>
          <rect x={x-18} y="109" width="36" height="9" fill="#819cb3"/>
          <path d={'M'+x+' 110v-'+Math.min(84, progress*1.8)} stroke="#e0e8ee" strokeWidth="10"/>
          {[-1,1].map(side => [1,2,3].map(i => progress >= 75 + (i-1)*10 &&
            <line key={side*i} x1={x} y1={54-i*8} x2={x+i*side*23} y2="80" stroke="#a3b9d1" strokeWidth="2"/>))}
        </g>)}
        {Array.from({length:10},(_,i)=> progress >= 48+i*3 &&
          <rect key={i} x={15+32*i} y="78" width="31" height="8" fill="#ede7d8"/>)}
        {load && <>
          <path d="M175 31V81H92V112M175 81H258V112M169 64l6 8 6-8M85 103l7 9 7-9M251 103l7 9 7-9" stroke="#ffac53" strokeWidth="4" fill="none"/>
          <text x="175" y="22">Load</text>
        </>}
      </svg>
      <label>Assembly · {stage}
        <input aria-label="Bridge assembly" type="range" value={progress} min={0} max={100} onChange={e => {
          const value = e.target.valueAsNumber;
          setProgress(value);
          setLoad(false);
          inspect(.8 + 4.3 * value / 100);
        }} />
      </label>
      <button type="button" aria-pressed={load} onClick={() => {
        setProgress(100);
        setLoad(!load);
        inspect(load ? 5.1 : 5.91);
      }}>Show load path</button>
      {load && <p className="mt-2">The orange arrows show an illustrative load path from the completed deck to the supports.</p>}
    </>
  );
}

function Scale({ inspect }: { inspect: Inspect }) {
  const [molecular, setMolecular] = useState(false);
  const scales: Steps = [
    ['Microscope', 1.1, 'The objective and stage position a sample for observation.'],
    ['DNA model', 5.35, 'This enlarged molecular diagram shows two strands of DNA. Individual bases are too small to see with a light microscope.'],
  ];
  return (
    <>
      <svg className="study-drawing" viewBox="0 0 350 156" aria-hidden="true">
        {molecular ? <>
          {Array.from({length:25},(_,i) => {
            const d = Math.cos(i*Math.PI/6)*38;
            return <g key={i} transform={'translate('+(55+i*10)+' 62)'}>
              <path d={'M0 '+d+'V'+(-d)} stroke="#97acbd" strokeWidth="2"/>
              <circle cy={d} r="4.5" fill="#ffac53"/><circle cy={-d} r="4.5" fill="#93dbe4" />
            </g>;
          })}
          <text x="175" y="138">Molecular scale · DNA</text>
        </> : <>
          <path d="M155 48C228 16 241 106 189 113H132M125 113H231" fill="none" stroke="#b8cadc" strokeWidth="12"/>
          <path d="M141 74H194M161 84H177" stroke="#f7f4ec" strokeWidth="5"/>
          <path d="M183 17L154 63" stroke="#ffac53" strokeWidth="17"/>
          <path d="M176 13L193 24" stroke="#f7f4ec" strokeWidth="9"/>
          <text x="175" y="144">Bench scale · Microscope</text>
        </>}
      </svg>
      <StepsBar active={Number(molecular)} steps={scales} choose={i => {
        setMolecular(i === 1);
        inspect(scales[i][1]);
      }} />
    </>
  );
}

function Power({ inspect }: { inspect: Inspect }) {
  const [wind, setWind] = useState(false);
  const [step, setStep] = useState(0);
  const steps: Steps = [
    ['Source', wind ? 1.55 : 2.4, wind ? 'Moving air turns a turbine connected to a generator.' : 'Photovoltaic cells convert sunlight into electrical energy.'],
    ['Converter', 3.08, 'The converter conditions the electrical supply for storage.'],
    ['Storage', 4.46, 'The battery stores energy for later use.'],
    ['Charger', 5.82, 'Energy reaches the vehicle through the charging equipment.'],
  ];
  return (
    <>
      <div className="flex gap-2" role="group" aria-label="Energy source">
        {['Sun', 'Wind'].map((name, i) => <button type="button" key={name} aria-pressed={wind === Boolean(i)}
          onClick={() => { setWind(Boolean(i)); setStep(0); inspect(i ? 1.55 : 2.4); }}>{name}</button>)}
      </div>
      <svg className="study-drawing" viewBox="0 0 350 126" aria-hidden="true">
        <g fill="none" stroke="#dde7ea" strokeWidth="3">
          {wind ? <path d="M42 45V73M42 45L21 52M42 45L61 59M42 45L44 21"/> :
            <><circle cx="42" cy="37" r="11" stroke="#ffac53"/><path d="M27 56H57L64 72H20ZM42 56V72M23 64H60"/></>}
          <path d="M111 36h38v36h-38ZM119 63l22-18M118 45h7M135 63h7M204 34h26v38h-26ZM211 29h12M210 51h14M217 44v14M286 72V30H314V72ZM293 39h14v9h-14ZM314 49q15 1 11 15" />
        </g>
        {[wind ? 'Wind' : 'Sun', 'Converter', 'Storage', 'Charger'].map((s,i)=>
          <g key={s} transform={'translate('+(42+i*86)+' 0)'}>
            {i>0 && <path d="M-57 55h28l-6-5m6 5-6 5" fill="none" stroke={step>=i ? '#ffac53':'#76839b'} strokeWidth="2"/>}
            <circle cy="88" r="5" fill={step>=i ? '#ffac53':'#76839b'}/><text y="111">{s}</text>
          </g>)}
      </svg>
      <StepsBar steps={steps} active={step} choose={i => { setStep(i); inspect(steps[i][1]); }} />
    </>
  );
}

const names: Record<IllustrationId, string> = {
  'computing-ai': 'Align a CPU and trace an input',
  'robotics-mechatronics': 'Follow the gripper',
  'mechanical-engineering': 'Turn the crank',
  'electronics-communication': 'Follow one signal',
  'civil-engineering': 'Assemble the bridge',
  'biotechnology-healthcare': 'Compare two scales',
  'energy-sustainability': 'Trace energy to the charger',
};

export function StallStudy({ id, seekRef, reduced }: {
  id: IllustrationId; seekRef: RefObject<Inspect | null>; reduced: boolean;
}) {
  const [open, setOpen] = useState(false);
  const inspect = (seconds: number) => seekRef.current?.(seconds);
  return (
    <details className="stall-study" onToggle={event => setOpen(event.currentTarget.open)}>
      <summary>{names[id]}</summary>
      {open && <div className="p-3 sm:p-4 pt-0">
        {id === 'computing-ai' && <Trace inspect={inspect} />}
        {id === 'robotics-mechatronics' && <Gripper key={String(reduced)} inspect={inspect} reduced={reduced} />}
        {id === 'mechanical-engineering' && <Crank inspect={inspect} />}
        {id === 'electronics-communication' && <Trace wireless inspect={inspect} />}
        {id === 'civil-engineering' && <Bridge inspect={inspect} />}
        {id === 'biotechnology-healthcare' && <Scale inspect={inspect} />}
        {id === 'energy-sustainability' && <Power inspect={inspect} />}
      </div>}
    </details>
  );
}
