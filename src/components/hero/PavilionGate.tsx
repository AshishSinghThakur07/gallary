import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Bot, Cpu, Dna, Cog, Radio, Landmark, Sun } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { EXHIBITION_THEMES } from '@/components/exhibition/interactive/config/exhibitionThemes';
import './pavilion.css';

const ink = '#101b35';
const orange = '#ff8500';
const symbols = [Cpu, Bot, Cog, Radio, Landmark, Dna, Sun];
const xy = (x: number, y: number) => 'translate(' + (233 + x - y * 0.62) + ' ' + (103 + x * 0.36 + y * 0.55) + ')';

function Block({ w, d, h, top = '#fffdf6', front = '#ddd8c9', side = '#a6a9ab' }: {
  w: number; d: number; h: number; top?: string; front?: string; side?: string;
}) {
  const left = -d * 0.62;
  const up = d * 0.55;
  const right = w * 0.36;
  return (
    <g stroke={ink} strokeOpacity=".22" strokeWidth=".7" strokeLinejoin="round">
      <path d={['M0 0', 'l', left, up, 'v', -h, 'l', -left, -up, 'Z'].join(' ')} fill={side} />
      <path d={['M', left, up, 'l', w, right, 'v', -h, 'l', -w, -right, 'Z'].join(' ')} fill={front} />
      <path d={['M0', -h, 'l', w, right, left, up, -w, -right, 'Z'].join(' ')} fill={top} />
    </g>
  );
}

function Stand({ index, x, y }: { index: number; x: number; y: number }) {
  const Icon = symbols[index];
  return (
    <g transform={xy(x, y)}>
      <Block w={91} d={7} h={76} front={ink} side="#354561" />
      <g transform="matrix(1 .36 0 1 -4 -72)">
        <rect width="91" height="4" fill={orange} />
        <text x="7" y="24" fill="#ffaf47" fontSize="14" fontWeight="700">{EXHIBITION_THEMES[index].code}</text>
        <Icon x={45} y={13} width={33} height={33} color="#f7f4ec" strokeWidth={1.25} />
        <path d="M8 34h20m-20 5h14m-14 5h18" stroke="#b4bed0" />
      </g>
      <g transform="translate(-4 20)">
        <Block w={65} d={24} h={25} />
        <g transform="translate(16 -11)">
          <Block w={34} d={14} h={8} top={index % 2 ? orange : '#586b84'} front={ink} />
        </g>
      </g>
    </g>
  );
}

/** Axonometric entrance illustration. The numbered hall is a schematic, not a stall assignment. */
function PavilionDrawing() {
  return (
    <svg viewBox="0 0 680 490" aria-hidden="true" className="block w-full">
      <path d="M15 313 465 475M225 63l437 157M14 278 283 40M393 480l269-239"
        fill="none" stroke={ink} strokeDasharray="4 5" opacity=".34" />
      <g transform={xy(0, 0)}>
        <Block w={420} d={345} h={18} top="#eee9dc" front={ink} side="#455570" />
      </g>
      <g transform="matrix(1 .36 -.62 .55 233 85)" fill="none">
        <rect x="7" y="7" width="406" height="331" stroke="#a7a398" />
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={'M' + (i*42+42) + ' 7v330 M7 ' + (i*33+33) + 'h406'} stroke="#d9d3c4" />)}
        <path d="M210 345V124m-94 0h188" stroke="#fffdf6" strokeWidth="58" />
        <path d="M210 345V124m-94 0h188" stroke={orange} strokeWidth="4" strokeDasharray="11 7" className="gate-route" />
        <path d="M198 222l12-14 12 14m-24 19 12-14 12 14" stroke={orange} strokeWidth="5" />
      </g>
      <g transform="translate(0 -18)">
        <Stand x={25} y={33} index={0} />
        <Stand x={164} y={33} index={1} />
        <Stand x={303} y={33} index={2} />
        <Stand x={25} y={146} index={3} />
        <Stand x={303} y={146} index={4} />
        <Stand x={25} y={255} index={5} />
        <Stand x={303} y={255} index={6} />
        {[125, 277].map(x => (
          <g key={x} transform={xy(x, 283)}>
            <Block w={17} d={31} h={103} front={ink} side="#354561" />
            <path d="M-12 18V-85" stroke={orange} strokeWidth="4" className="gate-light" />
          </g>
        ))}
        <g transform={xy(111, 276)}>
          <g transform="translate(0 -103)">
            <Block w={198} d={43} h={35} front={ink} side="#384b65" />
            <g transform="matrix(1 .36 0 1 -26 -11)">
              <text x="99" y="23" fill="white" textAnchor="middle" fontSize="15" letterSpacing="1.5" fontWeight="700">RRGI EXHIBITION</text>
              <rect y="31" width="198" height="4" fill={orange} className="gate-light" />
            </g>
          </g>
        </g>
        <g transform={xy(124, 316)}>
          <g transform="matrix(1 .36 0 1 0 -35)" fill="#c93632">
            <path className="gate-ribbon left" d="M0 0Q45 4 86 6v10Q45 16 0 10Z" />
            <path className="gate-ribbon right" d="M85 6Q129 4 170 0v10Q131 16 85 16Z" />
            <circle className="gate-seal" cx="85" cy="11" r="10" fill={orange} stroke="#c93632" strokeWidth="3" />
          </g>
        </g>
      </g>
    </svg>
  );
}

export function PavilionGate() {
  const reduced = useReducedMotion();
  const navigate = useNavigate();
  const [opening, setOpening] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const enter = (event: MouseEvent<HTMLAnchorElement>) => {
    if (reduced || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    if (opening) return;
    setOpening(true);
    timer.current = window.setTimeout(() => {
      setOpening(false);
      navigate('/#exhibition');
    }, 380);
  };

  return (
    <Link to="/#exhibition" onClick={enter} data-opening={opening}
      className="pavilion-gate block min-w-0 w-full text-navy no-underline">
      <PavilionDrawing />
      <span className="flex items-center justify-center gap-2 font-semibold text-sm sm:text-base min-h-11">
        Enter the seven-discipline exhibition. <ArrowUpRight size={18} aria-hidden />
      </span>
    </Link>
  );
}
