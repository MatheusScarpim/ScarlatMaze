import nodemailer from 'nodemailer';

import env from '../config/env';
import type { IStageInstanceDocument } from '../models/BoardInstance';
import { getSmtpSettings } from './settingsService';

interface EvaluationEmailPayload {
  coordinatorEmail: string;
  collaboratorName: string;
  stage: Pick<IStageInstanceDocument, 'title' | 'deadlineAt'>;
  boardInstanceId: string;
  stageInstanceId: string;
  tokens: Array<{ rating: number; token: string }>;
}

const renderHtml = (payload: EvaluationEmailPayload) => {
  const deadline = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(payload.stage.deadlineAt);

  const buttonStyles =
    'display:inline-block;margin:4px;padding:12px 16px;border-radius:12px;text-decoration:none;font-weight:600;box-shadow:0 2px 6px rgba(0,0,0,0.1);';

  const buttons = payload.tokens
    .map(({ rating, token }) => {
      const stars = '⭐'.repeat(rating);
      const url = `${env.basePublicUrl}/public/evaluations/${token}`;
      return `<a href="${url}" style="${buttonStyles}background:linear-gradient(90deg,#E30613 0%,#F36C21 50%,#FDD400 100%);color:#fff;">${stars}</a>`;
    })
    .join('');

  const textLinks = payload.tokens
    .map(({ rating, token }) => `[${rating}] ${env.basePublicUrl}/public/evaluations/${token}`)
    .join('\n');

  return {
    html: `
      <div style="font-family:'Poppins','Nunito','Inter',sans-serif;background:#F5F5F5;padding:32px;">
        <div style="max-width:520px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 12px 24px rgba(227,6,19,0.12);">
          <div style="background:linear-gradient(90deg,#E30613 0%,#F36C21 50%,#FDD400 100%);padding:24px;color:#fff;">
            <h1 style="margin:0;font-size:24px;">Hora de sorrir! 😄</h1>
          </div>
          <div style="padding:24px;color:#333333;">
            <p>Olá, coordenador(a)! Temos novidades sobre <strong>${payload.collaboratorName}</strong>.</p>
            <p>A etapa <strong>"${payload.stage.title}"</strong> venceu em <strong>${deadline}</strong> e precisamos da sua avaliação rápida.</p>
            <p>Escolha sua avaliação clicando nas estrelinhas:</p>
            <div style="text-align:center;margin:24px 0;">${buttons}</div>
            <p>Se preferir, use os links diretos:</p>
            <pre style="background:#F5F5F5;padding:12px;border-radius:12px;white-space:pre-wrap;">${textLinks}</pre>
            <p>Obrigado por cuidar das pessoas com tanto carinho! 💛</p>
          </div>
        </div>
      </div>
    `,
    text: `Olá! A etapa "${payload.stage.title}" do colaborador ${payload.collaboratorName} venceu em ${deadline}.

Avalie rapidamente escolhendo uma das opções:
${textLinks}

Obrigado!`
  };
};

export const sendEvaluationEmail = async (payload: EvaluationEmailPayload) => {
  const smtp = await getSmtpSettings();
  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: smtp.user
      ? {
          user: smtp.user,
          pass: smtp.pass
        }
      : undefined
  });

  const message = renderHtml(payload);

  await transporter.sendMail({
    from: smtp.from,
    to: payload.coordinatorEmail,
    subject: `Avalie o colaborador ${payload.collaboratorName}`,
    html: message.html,
    text: message.text
  });
};
