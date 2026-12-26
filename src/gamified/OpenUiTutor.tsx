import { createLibrary, defineComponent, Renderer } from '@openuidev/react-lang';
import { useState } from 'react';
import { z } from 'zod/v4';

const TutorInsight = defineComponent({
  name: 'TutorInsight',
  description: 'A concise design lesson with a principle, explanation and practice prompt.',
  props: z.object({
    label: z.string().describe('Short category label for the design lesson.'),
    title: z.string().describe('The main design principle.'),
    explanation: z.string().describe('A short explanation of the principle.'),
    practice: z.string().describe('One concrete action the learner can try.')
  }),
  component: ({ props }) => (
    <article className="openui-insight">
      <span>{props.label}</span>
      <h3>{props.title}</h3>
      <p>{props.explanation}</p>
      <div className="openui-practice"><strong>Try it</strong><p>{props.practice}</p></div>
    </article>
  )
});

export const tutorLibrary = createLibrary({
  id: 'emac-design-tutor',
  root: 'TutorInsight',
  components: [TutorInsight]
});

export const tutorPreviewPrograms = [
  'root = TutorInsight("DESIGN PRINCIPLE", "One clear next step", "Reduce visual competition so people know what to do first.", "Make the primary action the strongest element in the screen.")',
  'root = TutorInsight("HIERARCHY", "Let the headline lead", "People scan before they read. Use scale and spacing to make the order obvious.", "Compare the heading, supporting detail and action at a glance.")',
  'root = TutorInsight("ITERATION", "Change one thing, then test", "Focused iterations make it easier to learn which design choice helped.", "Ask someone to find the primary action without giving them a hint.")'
] as const;

export function OpenUiTutorPreview({ responseIndex }: { responseIndex: number }) {
  const [renderError, setRenderError] = useState(false);
  const response = tutorPreviewPrograms[responseIndex % tutorPreviewPrograms.length];

  return (
    <section className="openui-preview" aria-label="OpenUI renderer preview">
      <div className="openui-preview-label">
        <span className="openui-status-dot" />
        OpenUI Lang · local example
      </div>
      {renderError ? (
        <p className="openui-error" role="alert">The lesson preview could not be rendered.</p>
      ) : (
        <Renderer
          response={response}
          library={tutorLibrary}
          isStreaming={false}
          onError={errors => setRenderError(errors.length > 0)}
        />
      )}
      <p className="openui-disclaimer">Example response. Live AI is not connected.</p>
    </section>
  );
}
