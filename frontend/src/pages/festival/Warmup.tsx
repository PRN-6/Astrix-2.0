import { useState } from 'react';
import type { EventCategory } from '@astrix/shared';
import { ArrowIcon } from './Ornaments';

interface Challenge {
  prompt: string;
  choices: string[];
  answer: number;
  reason: string;
}
const rounds: Record<EventCategory, Challenge[]> = {
  TATVA: [
    {
      prompt:
        'A stage light doubles in brightness every second. It reaches full brightness at 10 seconds. When was it half as bright?',
      choices: ['5 seconds', '8 seconds', '9 seconds'],
      answer: 2,
      reason:
        'The last doubling takes the light from half brightness to full brightness in one second.',
    },
    {
      prompt: 'A row of 16 lamps is numbered from 0. Which number belongs to the last lamp?',
      choices: ['15', '16', '17'],
      answer: 0,
      reason: 'Counting from zero gives the lamps numbers 0 through 15.',
    },
    {
      prompt: 'A signal repeats red, gold, blue, blue. What colour is flash 26?',
      choices: ['Red', 'Gold', 'Blue'],
      answer: 1,
      reason: 'Six cycles use 24 flashes. Flash 26 is the second colour of the next cycle.',
    },
  ],
  ASTRA: [
    {
      prompt:
        'A stall has ₹600 in fixed costs. Each sale brings in ₹50 and costs ₹20. How many sales cover the fixed costs?',
      choices: ['12', '20', '30'],
      answer: 1,
      reason: 'Each sale contributes ₹30. Dividing ₹600 by ₹30 gives 20 sales.',
    },
    {
      prompt: 'An audience of 200 grows by 25%, then shrinks by 20%. How many people remain?',
      choices: ['200', '205', '210'],
      answer: 0,
      reason: 'The first change brings the audience to 250. The second takes away 50.',
    },
    {
      prompt:
        'You have one rehearsal hour. Plan A saves 15 minutes for 4 people. Plan B saves 8 minutes for 9 people. Which saves more total person-time?',
      choices: ['Plan A', 'Same time', 'Plan B'],
      answer: 2,
      reason: 'Plan B saves 72 person-minutes. Plan A saves 60.',
    },
  ],
};
export function Warmup({ division }: { division: EventCategory }) {
  const questions = rounds[division];
  const [step, setStep] = useState(-1);
  const [choice, setChoice] = useState<number>();
  const [points, setPoints] = useState(0);
  const round = questions[step];
  function advance() {
    setChoice(undefined);
    if (step >= questions.length) {
      setStep(0);
      setPoints(0);
    } else setStep(step + 1);
  }
  return (
    <div className="warmup">
      <div aria-live="polite">
        {round && (
          <>
            <span className="fest-label">
              Practice · {step + 1} / {questions.length}
            </span>
            <p>{round.prompt}</p>
            <div className="warmup-answers">
              {round.choices.map((text, i) => (
                <button
                  key={text}
                  disabled={choice !== undefined}
                  data-result={
                    choice === undefined
                      ? undefined
                      : i === round.answer
                        ? 'correct'
                        : i === choice
                          ? 'wrong'
                          : undefined
                  }
                  onClick={() => {
                    setChoice(i);
                    if (i === round.answer) setPoints(points + 1);
                  }}
                >
                  {text}
                </button>
              ))}
            </div>
            {choice !== undefined && (
              <p className="warmup-result">
                <strong>
                  {choice === round.answer
                    ? 'Correct. '
                    : 'The answer is ' + round.choices[round.answer] + '. '}
                </strong>
                {round.reason}
              </p>
            )}
          </>
        )}
        {step === questions.length && (
          <p>
            Practice complete. You got {points} out of {questions.length} right.
          </p>
        )}
      </div>
      {(!round || choice !== undefined) && (
        <button className="fest-action" onClick={advance}>
          {step === -1
            ? 'Try a practice challenge'
            : step === questions.length
              ? 'Play again'
              : step === questions.length - 1
                ? 'View score'
                : 'Next question'}
          <ArrowIcon />
        </button>
      )}
    </div>
  );
}
