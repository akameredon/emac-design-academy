import { createLibrary, defineComponent, Renderer } from '@openuidev/react-lang';
import { useState } from 'react';
import { z } from 'zod/v4';

const DesignInsight = defineComponent({
  name: 'DesignInsight',
  description: 'A practical AI graphic design coaching insight with an example and an action.',
  props: z.object({
    label: z.string().describe('Short AI graphic design category.'),
    title: z.string().describe('The main creative principle.'),
    explanation: z.string().describe('A concise practical explanation.'),
    practice: z.string().describe('One action the learner can take.')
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
  id: 'emac-ai-graphic-design-guide',
  root: 'DesignInsight',
  components: [DesignInsight]
});

export const tutorPreviewPrograms = [
  'root = DesignInsight("PROMPT CRAFT", "Describe the visual, not just the topic", "Name the subject, audience, art direction, composition, mood and final format so the image model has a useful brief.", "Turn one vague sentence into a detailed creative direction.")',
  'root = DesignInsight("IMAGE REFINEMENT", "Protect what must not change", "When editing portraits or products, state which details must remain identical and specify only the change you want.", "Write an edit prompt that changes the background while preserving the face.")',
  'root = DesignInsight("PRINT READINESS", "Inspect the file before delivery", "AI output can be too small or raster-based for some print jobs. Confirm dimensions, resolution, bleed, safe margins and vector logo assets.", "Create a final preflight checklist for a print flyer.")',
  'root = DesignInsight("BRAND CONSISTENCY", "Use approved brand assets", "Do not trust a generated logo or small text as final artwork. Place the real logo and exact copy as editable elements.", "Separate generated artwork from the final editable typography.")',
  'root = DesignInsight("COMPOSITION", "Give the eye a clear path", "One dominant subject, one headline and one action usually communicate better than competing focal points.", "Describe the visual order for a product advertisement.")',
  'root = DesignInsight("ART DIRECTION", "Choose one visual language", "A defined palette, lighting style, texture and mood help multiple generated assets feel like one campaign.", "Write a short art direction note for a campaign.")'
] as const;

export function OpenUiTutorPreview({ responseIndex }: { responseIndex: number }) {
  const [renderError, setRenderError] = useState(false);
  const response = tutorPreviewPrograms[responseIndex % tutorPreviewPrograms.length];

  return (
    <section className="openui-preview" aria-label="AI graphic design visual guide example">
      <div className="openui-preview-label"><span className="openui-status-dot" /> VISUAL GUIDE · SAMPLE</div>
      {renderError ? <p className="openui-error" role="alert">The visual guide could not be rendered.</p> : (
        <Renderer response={response} library={tutorLibrary} isStreaming={false} onError={errors => setRenderError(errors.length > 0)} />
      )}
      <p className="openui-disclaimer">Sample guidance preview. A live AI tutor is not connected in this demo.</p>
    </section>
  );
}
