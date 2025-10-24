import type { Request, Response } from 'express';

import { StageInstanceModel } from '../models/BoardInstance';
import { EvaluationTokenModel } from '../models/EvaluationToken';

const successHtml = (message: string) => `
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>Avaliação registrada</title>
    <style>
      body {
        font-family: 'Poppins','Nunito','Inter',sans-serif;
        background: linear-gradient(90deg,#E30613 0%,#F36C21 50%,#FDD400 100%);
        color: #333;
        display: flex;
        align-items: center;
        justify-content: center;
        height: 100vh;
        margin: 0;
      }
      .card {
        background: #fff;
        padding: 32px;
        border-radius: 16px;
        box-shadow: 0 12px 24px rgba(0,0,0,0.12);
        text-align: center;
        max-width: 420px;
      }
      h1 {
        margin-bottom: 16px;
      }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>⭐ Avaliação registrada com sucesso!</h1>
      <p>${message}</p>
    </div>
  </body>
</html>
`;

const errorHtml = (message: string) => `
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>Token inválido</title>
    <style>
      body {
        font-family: 'Poppins','Nunito','Inter',sans-serif;
        background: #F5F5F5;
        color: #333;
        display: flex;
        align-items: center;
        justify-content: center;
        height: 100vh;
        margin: 0;
      }
      .card {
        background: #fff;
        border-radius: 16px;
        box-shadow: 0 12px 24px rgba(0,0,0,0.12);
        padding: 32px;
        text-align: center;
        max-width: 420px;
      }
      h1 {
        color: #E30613;
      }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>Ops...</h1>
      <p>${message}</p>
    </div>
  </body>
</html>
`;

export const submitEvaluation = async (req: Request, res: Response) => {
  const tokenValue = req.params.token;

  const token = await EvaluationTokenModel.findOne({ token: tokenValue });
  if (!token) {
    return res.status(404).send(errorHtml('Este link não é válido ou já foi utilizado.'));
  }

  if (token.usedAt) {
    return res.status(410).send(errorHtml('Este link já foi utilizado para avaliar.'));
  }

  if (token.expiresAt < new Date()) {
    return res.status(410).send(errorHtml('Este link expirou. Solicite uma nova avaliação.'));
  }

  const stage = await StageInstanceModel.findById(token.stageInstanceId);

  if (!stage) {
    return res.status(404).send(errorHtml('Etapa não encontrada.'));
  }

  stage.rating = token.rating;
  stage.status = 'done';
  stage.evaluatedAt = new Date();
  await stage.save();

  token.usedAt = new Date();
  await token.save();

  return res
    .status(200)
    .send(successHtml(`A etapa "${stage.title}" recebeu a nota ${token.rating} estrelas.`));
};
