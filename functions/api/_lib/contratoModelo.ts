/**
 * Modelo-base do contrato da Digital Scale, em marcação simples e com TOKENS no
 * lugar de todo valor. Transcrito do "Modelo_Contrato_Digital_Scale.pdf"
 * (2026-12-21), SEM a qualificação das partes: os dados da agência (CPF, e-mail,
 * endereço) não ficam no repositório — moram em `sm_contrato_agencia` e entram no
 * documento só no navegador, em `src/lib/contrato.ts`.
 *
 * Ao mudar o modelo: os tokens permitidos são os de `TOKENS_CONTRATO`.
 */
import { TOKENS_CONTRATO } from '../../../src/lib/contrato'

export const MODELO_CLAUSULAS = `## CLÁUSULA PRIMEIRA – DO OBJETO

1.1. O presente contrato tem por objeto a prestação de serviços de marketing digital, gestão de redes sociais, produção audiovisual, gestão de tráfego pago e desenvolvimento de landing page pelo CONTRATADO à CONTRATANTE, para divulgação do estabelecimento {{CONTRATANTE}}, compreendendo:

a) gestão estratégica das redes sociais Instagram e Facebook, incluindo planejamento mensal, definição de linha editorial, organização de pautas, elaboração de legendas, programação e publicação dos conteúdos contratados;

b) produção mensal de {{QTD_VIDEOS}} vídeos, preferencialmente no formato vertical para Reels, incluindo roteirização, captação, edição e finalização profissional, com conteúdos relacionados ao estabelecimento, produtos, serviços, estrutura, atendimento e demais temas estratégicos pertinentes à CONTRATANTE;

c) produção mensal de {{QTD_POSTS}} posts com design profissional, incluindo criação de artes, peças gráficas e criativos estratégicos conforme planejamento aprovado;

d) elaboração de roteiros personalizados, considerando o posicionamento comercial da CONTRATANTE, seu público-alvo e os objetivos de comunicação;

e) realização de {{QTD_CAPTACOES}} captação(ões) presencial(is) profissional(is) por mês, mediante agendamento prévio entre as partes, utilizando equipamentos profissionais de produção audiovisual;

f) edição profissional dos vídeos e materiais produzidos, incluindo cortes, ajustes de imagem, tratamento básico de áudio, legendas quando aplicável e finalização;

g) planejamento mensal de conteúdo e elaboração de calendário editorial;

h) organização e otimização estratégica da biografia do Instagram, estruturação de destaques e definição de linha visual do feed, utilizando os elementos de identidade visual existentes;

i) gestão estratégica de campanhas de tráfego pago nas plataformas Meta Ads, abrangendo Facebook e Instagram, incluindo configuração, planejamento, acompanhamento, ajustes e otimização das campanhas contratadas;

j) acompanhamento do desempenho dos conteúdos e anúncios, visando identificar oportunidades de melhoria na comunicação digital;

k) suporte criativo e estratégico relacionado exclusivamente aos serviços contratados.

### 1.2. – DA APROVAÇÃO DOS CONTEÚDOS

1.2.1. Os conteúdos produzidos deverão ser encaminhados à CONTRATANTE para análise e aprovação por WhatsApp, e-mail ou outro canal previamente acordado.

1.2.2. A CONTRATANTE terá o prazo de 24 (vinte e quatro) horas corridas, contadas a partir do envio do material, para solicitar ajustes ou manifestar sua desaprovação.

1.2.3. Na ausência de manifestação dentro do prazo estabelecido, o material será considerado tacitamente aprovado, ficando o CONTRATADO autorizado a programar ou realizar sua publicação conforme o calendário editorial.

1.2.4. Solicitações de alterações apresentadas após o prazo estarão sujeitas à análise de viabilidade, especialmente quando o conteúdo já estiver programado ou publicado.

1.2.5. A aprovação tácita não afasta a responsabilidade das partes por informações comprovadamente incorretas ou conteúdos contrários à legislação aplicável.

1.2.6. Cada conteúdo contempla até 2 (duas) rodadas de ajustes, entendidas como correções pontuais sobre o material apresentado, solicitadas de uma só vez em cada rodada.

1.2.7. Ajustes além desse limite, mudanças de direcionamento em relação ao briefing ou ao planejamento aprovado e alterações solicitadas após a aprovação serão tratados como novo conteúdo, podendo ser descontados da quantidade mensal contratada ou orçados à parte, mediante concordância entre as partes.

### 1.3. – DO DESENVOLVIMENTO DA LANDING PAGE

1.3.1. O presente contrato contempla o desenvolvimento de 1 (uma) landing page institucional e comercial, pelo valor único de {{VALOR_LANDING}}, contratado adicionalmente aos honorários mensais.

1.3.2. A landing page terá como finalidade apresentar a CONTRATANTE, seus serviços, produtos e informações comerciais, facilitando o acesso dos visitantes aos canais de contato da CONTRATANTE.

1.3.3. O desenvolvimento compreenderá uma página responsiva, adaptada para dispositivos móveis e computadores, incluindo estrutura visual, organização das informações e botões de contato.

1.3.4. O valor de desenvolvimento não inclui domínio, hospedagem, serviços externos pagos, funcionalidades adicionais, integrações complexas ou manutenção contínua após a entrega.

1.3.5. A contratação e o pagamento de domínio e hospedagem, quando necessários, serão de responsabilidade da CONTRATANTE, incluindo eventuais taxas de renovação.

1.3.6. O desenvolvimento dependerá do fornecimento das informações, imagens, acessos e demais materiais necessários pela CONTRATANTE.

1.3.7. A landing page será desenvolvida durante a vigência contratual, em prazo previamente alinhado entre as partes por escrito, contado a partir do recebimento dos materiais e acessos necessários.

1.3.8. Alterações estruturais, funcionalidades adicionais, novas páginas e manutenção após a entrega poderão ser objeto de contratação separada.

1.3.9. A forma e a data de pagamento da landing page serão definidas na Cláusula Segunda.

### 1.4. – DA GESTÃO DE TRÁFEGO PAGO

1.4.1. O CONTRATADO realizará gestão de campanhas publicitárias nas plataformas Meta Ads, incluindo Facebook e Instagram, conforme objetivos comerciais definidos em conjunto com a CONTRATANTE.

1.4.2. A prestação dos serviços poderá compreender configuração de campanhas, organização de públicos, seleção de posicionamentos, criação ou adaptação de criativos, acompanhamento de indicadores e otimizações estratégicas.

1.4.3. Os honorários referentes à gestão de tráfego pago estão incluídos no valor mensal contratado de {{MENSALIDADE}}.

1.4.4. O investimento destinado à veiculação dos anúncios não está incluído nos honorários e será de responsabilidade exclusiva da CONTRATANTE.

1.4.5. O orçamento publicitário será definido por alinhamento prévio entre as partes, considerando os objetivos comerciais e a disponibilidade financeira da CONTRATANTE.

1.4.6. Os pagamentos às plataformas de anúncios serão realizados diretamente pela CONTRATANTE, utilizando seus próprios meios de pagamento ou procedimento expressamente acordado entre as partes.

1.4.7. O CONTRATADO não será obrigado a custear anúncios com recursos próprios.

1.4.8. A ausência de saldo, falha no pagamento ou restrição da conta publicitária poderá resultar na suspensão das campanhas, não caracterizando descumprimento contratual pelo CONTRATADO quando não houver contribuição de sua conduta.

1.4.9. A gestão de tráfego pago não constitui garantia de determinado número de vendas, reservas, pedidos, clientes, alcance, conversões ou faturamento.

1.4.10. A contratação não inclui gestão de Google Ads ou outras plataformas publicitárias além de Meta Ads, salvo ajuste escrito entre as partes.

### 1.5. – DOS RESULTADOS E LIMITAÇÕES

1.5.1. O CONTRATADO compromete-se a executar os serviços com diligência, qualidade técnica e boas práticas profissionais.

1.5.2. Não serão garantidos resultados específicos de alcance, engajamento, vendas, faturamento, pedidos, seguidores ou geração de leads.

1.5.3. As partes reconhecem que os resultados das ações de marketing estão sujeitos a fatores internos e externos, caracterizando a prestação dos serviços obrigação de meio, e não de resultado.

### 1.6. – DOS DESLOCAMENTOS

1.6.1. Está incluída nos honorários a realização de {{QTD_CAPTACOES}} captação(ões) presencial(is) profissional(is) por mês.

1.6.2. Os custos de deslocamento, hospedagem, alimentação e demais despesas necessárias à execução das captações, incluindo combustível, pedágios, estacionamento e passagens, não estão incluídos nos honorários contratados, independentemente da distância percorrida.

1.6.3. As despesas serão de responsabilidade da CONTRATANTE, devendo ser previamente informadas pelo CONTRATADO e aprovadas pela CONTRATANTE antes da captação.

1.6.4. As despesas aprovadas serão reembolsadas ao CONTRATADO ou pagas diretamente pela CONTRATANTE, conforme alinhado entre as partes, e não se confundem com os honorários mensais.

### 1.7. – DOS SERVIÇOS NÃO INCLUSOS

O presente contrato não contempla:

a) gerenciamento diário de Stories, coberturas em tempo real ou eventos, salvo contratação adicional;

b) atendimento de mensagens via Direct, WhatsApp, Messenger, e-mail ou outros canais;

c) respostas a comentários, avaliações, menções, interação com seguidores, gestão de comunidade ou execução de SAC digital;

d) investimento financeiro nas plataformas de anúncios;

e) gestão de Google Ads, TikTok Ads ou outras plataformas publicitárias não expressamente contratadas;

f) desenvolvimento de lojas virtuais, sistemas, aplicativos ou páginas adicionais além da landing page contratada;

g) contratação, renovação ou pagamento de domínio e hospedagem;

h) gestão de Google Meu Negócio;

i) criação de logotipo ou identidade visual completa;

j) impressão de materiais físicos ou contratação de fornecedores externos;

k) manutenção contínua da landing page após sua entrega;

l) elaboração de relatórios formais periódicos, salvo ajuste expresso;

m) quaisquer outros serviços não previstos expressamente neste contrato.

1.8. Qualquer atividade, campanha, conteúdo, captação ou demanda não prevista dependerá de análise de viabilidade, aprovação de orçamento e concordância entre as partes.

## CLÁUSULA SEGUNDA – DOS HONORÁRIOS E DA FORMA DE PAGAMENTO

2.1. Pela prestação dos serviços descritos na Cláusula Primeira, a CONTRATANTE pagará ao CONTRATADO o valor de {{MENSALIDADE}} mensais, durante {{PRAZO_MESES}} meses, totalizando {{TOTAL_HONORARIOS}} em honorários.

2.1.1. Além dos honorários mensais, foi contratado o desenvolvimento de 1 (uma) landing page pelo valor único de {{VALOR_LANDING}}.

2.1.2. O valor total deste contrato, incluindo os serviços mensais e o desenvolvimento da landing page, corresponde a {{VALOR_TOTAL}}, não incluídos os investimentos publicitários e demais despesas expressamente previstas.

### 2.2. – DO CRONOGRAMA DE PAGAMENTOS

2.2.1. Os pagamentos serão realizados mensalmente, com vencimento no dia {{DIA_VENCIMENTO}} de cada mês, conforme o seguinte cronograma:

{{CRONOGRAMA}}

2.2.2. O pagamento da última parcela não implica encerramento antecipado do contrato, permanecendo o CONTRATADO responsável pela execução dos serviços até o término da vigência contratual.

2.2.3. O valor mensal corresponde ao conjunto dos serviços contratados, não sendo permitida a redução unilateral dos honorários mediante exclusão ou fracionamento de atividades, salvo acordo escrito ou disposição legal aplicável.

2.3. Os pagamentos poderão ser realizados por transferência bancária, PIX ou dinheiro, conforme os dados informados pelo CONTRATADO.

2.3.1. Somente serão considerados válidos os pagamentos feitos em conta de titularidade do CONTRATADO. Pagamentos feitos a terceiros ou em contas não informadas pelo CONTRATADO não quitam os valores devidos.

2.3.2. O CONTRATADO emitirá o documento fiscal correspondente aos valores recebidos, nos termos da legislação aplicável.

2.4. Em caso de atraso, incidirá multa moratória de 2% (dois por cento) sobre o valor vencido, acrescida de juros de 1% (um por cento) ao mês, calculados proporcionalmente até a efetiva quitação, observada a legislação aplicável.

2.4.1. O atraso superior a 5 (cinco) dias corridos autoriza o CONTRATADO, mediante comunicação à CONTRATANTE, a suspender temporariamente a execução dos serviços até a regularização do débito, observadas as disposições legais aplicáveis.

2.4.2. A suspensão justificada por inadimplência não implicará cancelamento automático das obrigações financeiras assumidas, ressalvadas as hipóteses previstas em lei.

## CLÁUSULA TERCEIRA – DA VIGÊNCIA

3.1. O presente contrato terá vigência determinada de {{PRAZO_MESES}} meses, com início previsto em {{DATA_INICIO}} e término previsto em {{DATA_TERMINO}}, datas sujeitas à confirmação expressa das partes antes da assinatura.

3.2. Confirmado o início previsto na cláusula anterior, as partes reconhecerão essa data como marco inicial da execução contratual, independentemente da data de assinatura deste instrumento.

3.3. Durante a vigência, os honorários permanecerão devidos conforme as condições estabelecidas na Cláusula Segunda.

3.4. Com antecedência mínima de 30 (trinta) dias do término previsto, o CONTRATADO comunicará à CONTRATANTE, pelos canais oficiais, a proximidade do encerramento do contrato.

3.5. Caso a CONTRATANTE manifeste por escrito, inclusive por WhatsApp ou e-mail, o interesse em dar continuidade aos serviços, o contrato será prorrogado por igual período, mantidas as mesmas condições, valores e escopo.

3.5.1. Qualquer alteração de valores, escopo, quantidades ou demais condições na prorrogação será formalizada por meio de termo aditivo assinado pelas partes.

3.5.2. Não havendo manifestação de continuidade até o término da vigência, o contrato será encerrado na data prevista, sem necessidade de nova comunicação.

3.6. A conclusão antecipada de determinadas atividades, incluindo a entrega da landing page, não representa encerramento automático do contrato nem dispensa das demais obrigações assumidas.

## CLÁUSULA QUARTA – DA RESCISÃO CONTRATUAL

4.1. O contrato poderá ser rescindido antecipadamente mediante acordo entre as partes ou nas hipóteses previstas neste instrumento e na legislação aplicável.

4.2. Caso a CONTRATANTE solicite a rescisão antecipada sem justa causa ou motivo legalmente justificável, será devida ao CONTRATADO multa compensatória equivalente a 50% (cinquenta por cento) do valor dos honorários correspondentes ao período contratual restante ainda não vencido, observados os princípios da proporcionalidade, da boa-fé e os limites previstos na legislação aplicável.

4.2.1. A solicitação de rescisão deverá ser comunicada por escrito com antecedência mínima de 30 (trinta) dias, durante os quais os serviços serão prestados e os honorários permanecerão devidos normalmente. A multa prevista no item anterior incidirá sobre o período restante após o término do aviso prévio.

4.3. Permanecerão exigíveis os valores correspondentes aos serviços efetivamente prestados, as parcelas vencidas e não quitadas e os encargos moratórios eventualmente incidentes, vedada a cobrança em duplicidade.

4.4. A multa compensatória não será aplicada quando a rescisão decorrer de descumprimento contratual relevante imputável ao CONTRATADO ou de hipótese legal que afaste sua exigibilidade.

4.5. Valores eventualmente pagos antecipadamente por serviços não executados serão objeto de apuração proporcional, observada a legislação aplicável.

4.6. Em caso de inadimplência superior a 15 (quinze) dias corridos ou descumprimento contratual relevante pela CONTRATANTE, o CONTRATADO poderá, mediante comunicação formal, rescindir o contrato e interromper a prestação dos serviços.

4.7. Permanecerão exigíveis os valores vencidos e não quitados, encargos moratórios e eventual indenização legalmente cabível, vedada a cobrança em duplicidade.

4.8. O valor de desenvolvimento da landing page, quando o serviço tiver sido integralmente prestado, permanecerá devido, observadas as regras legais sobre rescisão e restituição de valores.

## CLÁUSULA QUINTA – DA CONFIDENCIALIDADE

5.1. As partes comprometem-se a manter sigilo sobre informações estratégicas, comerciais, financeiras, dados, senhas e informações confidenciais obtidas durante a execução contratual, pelo prazo de 5 (cinco) anos após seu encerramento.

5.2. Fica vedada a divulgação de informações confidenciais sem autorização da parte titular, salvo exigência legal ou judicial.

5.3. A obrigação não abrange informações comprovadamente públicas ou legitimamente obtidas por outros meios.

## CLÁUSULA SEXTA – DOS DIREITOS AUTORAIS

6.1. Os conteúdos produzidos no âmbito deste contrato são protegidos pela Lei nº 9.610/1998 e demais disposições legais aplicáveis.

6.2. Após a respectiva quitação, a CONTRATANTE poderá utilizar os materiais finais entregues para divulgação de seu estabelecimento, inclusive após o encerramento contratual, respeitados os direitos de terceiros.

6.3. O CONTRATADO poderá utilizar os materiais produzidos em seu portfólio profissional, observadas as autorizações de imagem e as obrigações de confidencialidade.

6.4. Arquivos editáveis, projetos-fonte, arquivos abertos e demais materiais de produção não integram o objeto contratado, salvo ajuste escrito em contrário.

6.5. A landing page desenvolvida poderá ser utilizada pela CONTRATANTE após sua quitação, respeitadas eventuais licenças de ferramentas, modelos, plugins e materiais de terceiros.

## CLÁUSULA SÉTIMA – DO USO DE MATERIAIS NÃO QUITADOS

7.1. Os conteúdos produzidos e devidamente quitados poderão permanecer publicados e ser utilizados normalmente após eventual rescisão, respeitados os direitos de terceiros.

7.2. Fica vedada a utilização não autorizada de materiais ainda não quitados.

7.3. A utilização irregular poderá resultar na obrigação de regularizar os valores pendentes e reparar eventuais prejuízos comprovados, observada a legislação aplicável.

## CLÁUSULA OITAVA – DA PROTEÇÃO DE DADOS PESSOAIS

8.1. As partes comprometem-se a observar a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018).

8.2. Nas operações em que o CONTRATADO tratar dados pessoais em nome da CONTRATANTE, conforme suas instruções, atuará como operador, sem prejuízo da definição das responsabilidades efetivas de cada parte.

8.3. Ambas as partes deverão adotar medidas técnicas e administrativas adequadas à proteção dos dados pessoais tratados em razão do contrato.

## CLÁUSULA NONA – DO ENVIO DE INFORMAÇÕES E DA COLABORAÇÃO

9.1. A CONTRATANTE compromete-se a fornecer informações, materiais, acessos e demais elementos necessários à execução dos serviços, preferencialmente com antecedência mínima de 48 (quarenta e oito) horas em relação à atividade que deles dependa.

9.2. O atraso ou envio incompleto de informações indispensáveis poderá ocasionar a reprogramação das atividades afetadas, mediante comunicação.

9.3. Caso a ausência de colaboração ultrapasse 15 (quinze) dias corridos, após solicitação formal, os prazos de execução poderão ser prorrogados proporcionalmente ao impedimento.

9.4. A reposição de conteúdos prejudicados exclusivamente pela ausência de colaboração dependerá de novo alinhamento entre as partes.

9.5. A ausência de colaboração não afasta automaticamente o pagamento dos honorários correspondentes à disponibilidade da equipe e aos serviços efetivamente executados, observada a legislação aplicável.

9.6. O CONTRATADO não responderá por atrasos comprovadamente decorrentes da ausência de informações, materiais, aprovações ou acessos necessários, ressalvadas suas responsabilidades legais.

9.7. As quantidades de conteúdos e captações são mensais. Aquelas não utilizadas no mês por motivo atribuível à CONTRATANTE, como falta de materiais, de aprovação, de agenda ou de acesso, não se acumulam para os meses seguintes nem geram desconto nos honorários, salvo acordo escrito entre as partes.

## CLÁUSULA DÉCIMA – DA ENTREGA, REGISTRO E ACEITE DOS MATERIAIS

10.1. Os materiais produzidos serão disponibilizados por canais digitais previamente definidos, como Google Drive, WhatsApp ou e-mail.

10.2. O prazo para análise e solicitação de ajustes será de 24 (vinte e quatro) horas corridas, conforme previsto na Cláusula Primeira.

10.3. Na ausência de manifestação no prazo estabelecido, o material será considerado tacitamente aprovado, ficando o CONTRATADO autorizado a realizar sua publicação.

10.4. O aceite poderá ocorrer de forma expressa, por mensagem escrita, ou tácita, nas condições previstas neste contrato.

10.5. Os registros de envio, recebimento e aprovação mantidos nos canais oficiais poderão ser utilizados como elementos de comprovação da entrega e do processo de aprovação.

10.6. Solicitações de ajustes posteriores à aprovação estarão sujeitas à análise de viabilidade, especialmente quando o material já estiver programado ou publicado.

## CLÁUSULA DÉCIMA PRIMEIRA – DO PLANEJAMENTO

11.1. O CONTRATADO terá liberdade técnica e criativa para executar os serviços, respeitando o briefing, o planejamento estratégico aprovado e as características comerciais da CONTRATANTE.

11.2. Alterações substanciais de direcionamento solicitadas após a aprovação do planejamento poderão resultar em reavaliação de prazos e eventual orçamento adicional, mediante concordância entre as partes.

## CLÁUSULA DÉCIMA SEGUNDA – DA NÃO EXCLUSIVIDADE

12.1. O contrato não estabelece exclusividade comercial entre as partes.

12.2. O CONTRATADO poderá atender outros clientes, inclusive do mesmo segmento, preservando as informações confidenciais e os interesses legítimos da CONTRATANTE.

## CLÁUSULA DÉCIMA TERCEIRA – DO USO DE IMAGEM E VOZ

13.1. A CONTRATANTE autoriza o CONTRATADO a utilizar o nome comercial, materiais produzidos e imagens do estabelecimento para execução dos serviços contratados e divulgação de seu portfólio profissional, respeitados os direitos de terceiros e a legislação aplicável.

13.2. A utilização da imagem ou voz pessoal do representante legal dependerá de sua autorização específica, quando necessária.

13.3. O uso para campanhas publicitárias próprias do CONTRATADO ou finalidades distintas das contratadas dependerá de autorização específica.

## CLÁUSULA DÉCIMA QUARTA – DO DIREITO DE IMAGEM DO CONTRATADO

14.1. O CONTRATADO e seus profissionais não possuem obrigação de aparecer nos conteúdos produzidos.

14.2. O uso de suas imagens ou vozes dependerá de autorização expressa dos respectivos titulares.

## CLÁUSULA DÉCIMA QUINTA – DAS CAPTAÇÕES PRESENCIAIS E REAGENDAMENTOS

15.1. As captações presenciais deverão ser agendadas com antecedência mínima de 48 (quarenta e oito) horas, respeitada a disponibilidade operacional do CONTRATADO.

15.2. Cancelamentos ou pedidos de reagendamento com antecedência inferior a 24 (vinte e quatro) horas poderão ser considerados como captação realizada quando houver reserva efetiva de agenda ou mobilização operacional comprovável, ressalvadas circunstâncias legalmente justificáveis.

15.3. O não comparecimento injustificado da CONTRATANTE poderá resultar na contabilização da captação como realizada, mediante registro da ocorrência.

15.4. Eventual captação adicional dependerá de disponibilidade e alinhamento prévio quanto a custos e condições.

15.5. Não será garantida disponibilidade em datas de maior demanda ou não previamente agendadas.

## CLÁUSULA DÉCIMA SEXTA – DA RESPONSABILIDADE CIVIL

16.1. A responsabilidade civil do CONTRATADO por danos diretos comprovadamente decorrentes de falhas na execução dos serviços ficará limitada ao valor total efetivamente pago pela CONTRATANTE durante a vigência, desde que tal limitação seja permitida pela legislação aplicável.

16.2. A limitação não se aplica às hipóteses de dolo, culpa grave, violação de direitos indisponíveis ou outras situações em que a legislação proíba ou restrinja a limitação de responsabilidade.

16.3. O CONTRATADO não responderá por prejuízos decorrentes exclusivamente de atos ou omissões da CONTRATANTE, de terceiros ou de circunstâncias externas fora de seu controle, ressalvadas suas responsabilidades legais.

## CLÁUSULA DÉCIMA SÉTIMA – DA COMUNICAÇÃO

17.1. As comunicações ocorrerão preferencialmente por WhatsApp ou e-mail, utilizando os contatos informados neste instrumento.

17.2. Qualquer alteração dos dados de contato deverá ser comunicada à outra parte.

17.3. Aprovações, solicitações e alinhamentos realizados por escrito nos canais oficiais poderão ser utilizados como registros contratuais.

## CLÁUSULA DÉCIMA OITAVA – DA RELAÇÃO ENTRE AS PARTES

18.1. O presente contrato possui natureza civil de prestação de serviços, não estabelecendo, por si só, vínculo empregatício, societário ou associativo entre as partes.

18.2. O CONTRATADO exercerá suas atividades com autonomia técnica e operacional, observadas as condições contratadas e a legislação aplicável.

## CLÁUSULA DÉCIMA NONA – DA CESSÃO E TRANSFERÊNCIA

19.1. A CONTRATANTE não poderá ceder ou transferir a terceiros seus direitos e obrigações contratuais sem autorização prévia e por escrito do CONTRATADO.

## CLÁUSULA VIGÉSIMA – DAS ALTERAÇÕES DE ESCOPO

20.1. Qualquer alteração, ampliação ou redução dos serviços contratados deverá ser previamente analisada pelo CONTRATADO.

20.2. Havendo alteração do escopo, as partes poderão ajustar novos valores, prazos e condições comerciais mediante formalização por escrito.

20.3. A execução eventual de serviços não previstos não implica sua inclusão automática no escopo contratado.

## CLÁUSULA VIGÉSIMA PRIMEIRA – DO SUPORTE

21.1. O suporte relacionado aos serviços contratados será prestado preferencialmente via WhatsApp, durante o horário comercial, de segunda a sexta-feira, exceto feriados.

21.2. O suporte não inclui atendimento aos clientes finais da CONTRATANTE ou atividades expressamente excluídas do escopo.

## CLÁUSULA VIGÉSIMA SEGUNDA – DA ASSINATURA DIGITAL

22.1. O contrato poderá ser assinado eletronicamente por meio de plataformas como Autentique, ZapSign ou similares, observados os requisitos legais de identificação, autenticidade e integridade.

22.2. As partes reconhecem a validade das assinaturas eletrônicas realizadas em conformidade com a legislação aplicável.

## CLÁUSULA VIGÉSIMA TERCEIRA – DA SOLUÇÃO DE CONFLITOS E DO FORO

23.1. As partes buscarão solucionar amigavelmente eventuais divergências decorrentes deste contrato.

23.2. Poderão, de comum acordo, recorrer à mediação ou a outro método adequado de solução de conflitos, sem prejuízo do acesso ao Poder Judiciário.

23.3. Fica eleito o foro da Comarca de Atibaia/SP para dirimir controvérsias decorrentes deste contrato, ressalvadas as hipóteses de competência legal obrigatória e os direitos assegurados pela legislação aplicável.

## CLÁUSULA VIGÉSIMA QUARTA – DAS AUTORIZAÇÕES DE IMAGEM DE TERCEIROS

24.1. A CONTRATANTE deverá obter as autorizações necessárias para utilização de imagem e voz de funcionários, colaboradores, clientes ou terceiros que participem das produções, quando tal obtenção estiver sob sua responsabilidade.

24.2. A CONTRATANTE responderá por reclamações decorrentes da ausência ou irregularidade dessas autorizações, observada a responsabilidade individual de cada parte.

24.3. Eventual ressarcimento dependerá da comprovação de prejuízo e do nexo com a conduta da parte responsável.

## CLÁUSULA VIGÉSIMA QUINTA – DAS PAUSAS PROGRAMADAS

25.1. Caso a CONTRATANTE solicite suspensão temporária dos serviços durante a vigência, e desde que a pausa seja formalmente aceita pelo CONTRATADO, as partes poderão estabelecer por escrito valor destinado à manutenção de agenda e disponibilidade operacional, limitado a 50% (cinquenta por cento) da mensalidade contratada durante a suspensão.

25.2. Esse valor não será cobrado cumulativamente com a mensalidade integral do mesmo período, ressalvados serviços adicionais previamente autorizados e efetivamente executados.

25.3. A retomada dependerá de alinhamento entre as partes quanto ao cronograma e às condições financeiras.

25.4. Estas disposições não se aplicam às suspensões decorrentes de descumprimento relevante imputável ao CONTRATADO.

## CLÁUSULA VIGÉSIMA SEXTA – DA EXECUÇÃO SIMULTÂNEA DO MESMO ESCOPO

26.1. A CONTRATANTE compromete-se a comunicar previamente ao CONTRATADO eventual contratação de terceiro para execução de serviços idênticos ou substancialmente semelhantes aos previstos neste instrumento.

26.2. Caso a contratação paralela provoque interferências relevantes na execução, as partes buscarão estabelecer responsabilidades e procedimentos para evitar conflitos operacionais.

26.3. O descumprimento do dever de comunicação, quando acompanhado de prejuízo comprovado à execução, poderá ensejar notificação para regularização e adoção das medidas legais cabíveis.

## CLÁUSULA VIGÉSIMA SÉTIMA – DA RESPONSABILIDADE SOBRE MATERIAIS FORNECIDOS

27.1. A CONTRATANTE será responsável pela veracidade das informações comerciais e pela regularidade dos direitos de utilização dos materiais fornecidos ao CONTRATADO.

27.2. Caso esses materiais violem direitos de terceiros, a CONTRATANTE responderá pelos prejuízos comprovadamente decorrentes de sua conduta, observadas as responsabilidades de cada parte.

## CLÁUSULA VIGÉSIMA OITAVA – DO CASO FORTUITO E DA FORÇA MAIOR

28.1. Nenhuma das partes será responsabilizada por descumprimentos ou atrasos comprovadamente decorrentes de caso fortuito ou força maior, nos termos da legislação aplicável.

28.2. Os prazos diretamente afetados poderão ser suspensos ou reprogramados durante o período necessário à superação do impedimento, mediante comunicação entre as partes.

## CLÁUSULA VIGÉSIMA NONA – DO ARMAZENAMENTO DOS ARQUIVOS

29.1. O CONTRATADO manterá armazenados os arquivos finais produzidos e entregues pelo prazo de até 90 (noventa) dias após a respectiva entrega, sem prejuízo das obrigações legais de conservação aplicáveis.

29.2. Após esse prazo, poderá excluir os arquivos de seus sistemas, ressalvadas as hipóteses de preservação legal ou acordo específico.

29.3. Recomenda-se que a CONTRATANTE realize cópias de segurança dos materiais recebidos.

## CLÁUSULA TRIGÉSIMA – DA CONTESTAÇÃO DE COBRANÇAS

30.1. A CONTRATANTE deverá, preferencialmente, apresentar eventual contestação de cobrança em até 5 (cinco) dias úteis após seu recebimento, permitindo análise administrativa.

30.2. A ausência de contestação nesse prazo não prejudicará o exercício dos direitos assegurados pela legislação aplicável.

## CLÁUSULA TRIGÉSIMA PRIMEIRA – DOS RELATÓRIOS E MÉTRICAS

31.1. O CONTRATADO realizará acompanhamento estratégico das publicações orgânicas e campanhas publicitárias contratadas.

31.2. Poderá apresentar informações e indicadores de desempenho, conforme os dados disponibilizados pelas plataformas.

31.3. A elaboração de relatórios formais periódicos não integra o escopo contratado, salvo ajuste escrito entre as partes.

31.4. As métricas apresentadas possuem caráter informativo e não constituem garantia de resultados comerciais específicos.

## CLÁUSULA TRIGÉSIMA SEGUNDA – DA RESPONSABILIDADE SOBRE PLATAFORMAS DIGITAIS

32.1. O CONTRATADO não será responsável por falhas técnicas, bloqueios, restrições de contas, alterações de políticas internas ou indisponibilidade de funcionalidades das plataformas digitais quando decorrentes de fatores fora de seu controle e sem contribuição de sua conduta.

32.2. O CONTRATADO compromete-se a adotar boas práticas profissionais e auxiliar a CONTRATANTE, dentro do escopo contratado, na adequação às políticas das plataformas, sem garantia de disponibilidade contínua.

## CLÁUSULA TRIGÉSIMA TERCEIRA – DA RESPONSABILIDADE SOBRE DECISÕES COMERCIAIS E OPERACIONAIS

33.1. O CONTRATADO não será responsável por decisões comerciais e operacionais tomadas exclusivamente pela CONTRATANTE, incluindo precificação, políticas internas, qualidade do atendimento, cumprimento de prazos, estoque, logística e organização do estabelecimento.

33.2. A CONTRATANTE reconhece que o desempenho dos conteúdos e campanhas poderá ser influenciado por fatores internos e externos alheios ao controle do CONTRATADO.

33.3. Estas disposições não afastam responsabilidades legalmente atribuíveis ao CONTRATADO por seus próprios atos ou omissões.

## CLÁUSULA TRIGÉSIMA QUARTA – DOS ACESSOS E DA TITULARIDADE DAS CONTAS

34.1. Os perfis, páginas, contas de anúncios, gerenciadores de negócios e demais contas digitais utilizadas na execução dos serviços pertencem à CONTRATANTE, ainda que criados ou configurados pelo CONTRATADO.

34.2. A CONTRATANTE concederá ao CONTRATADO os acessos necessários, preferencialmente por meio de permissões de parceiro ou de usuário, evitando o compartilhamento de senhas pessoais.

34.3. O CONTRATADO utilizará os acessos exclusivamente para a execução dos serviços contratados e manterá sigilo sobre senhas e informações obtidas.

34.4. No encerramento do contrato, por qualquer motivo, o CONTRATADO removerá seus acessos ou os devolverá à CONTRATANTE, sem retenção de contas, perfis ou ativos digitais, ressalvada a cobrança dos valores devidos pelos meios legais.

34.5. Débitos, cobranças, restrições ou bloqueios das contas de anúncios e perfis da CONTRATANTE são de sua responsabilidade, salvo quando decorrentes de conduta comprovada do CONTRATADO.

## CLÁUSULA TRIGÉSIMA QUINTA – DAS MÚSICAS, IMAGENS E RECURSOS DE TERCEIROS

35.1. Nos conteúdos produzidos, o CONTRATADO utilizará músicas, imagens, fontes, efeitos e demais recursos provenientes de bancos licenciados, de uso livre ou disponibilizados pelas próprias plataformas de publicação, observadas as respectivas regras de uso.

35.2. Áudios e músicas disponibilizados pelas plataformas, como as bibliotecas de áudio do Instagram e do Facebook, estão sujeitos às regras dessas plataformas, que podem restringir, silenciar ou remover o áudio a qualquer tempo, sem responsabilidade do CONTRATADO.

35.3. Músicas, imagens, marcas, logotipos e demais materiais fornecidos ou indicados pela CONTRATANTE são de sua responsabilidade, nos termos da Cláusula Vigésima Sétima.

35.4. O uso de músicas comerciais protegidas em anúncios pagos ou fora das plataformas dependerá de licenciamento específico, cujo custo, quando houver, será de responsabilidade da CONTRATANTE, mediante prévio alinhamento.`

/** O que o navegador manda sobre o projeto — nada de CPF, CNPJ, endereço ou valor. */
export interface ProjetoContrato {
  cliente: string
  segmento: string
  cidade: string
  prazoMeses: number
  socialMedia: boolean
  videos: number
  posts: number
  captacoes: number
  trafego: boolean
  landing: boolean
  pagamentoLanding: string
  servicosExtras: string
  detalhes: string
  /** Aprendizados da agência (ajustes de contratos anteriores, já sem dado de cliente). */
  licoes: LicaoContrato[]
}

export interface LicaoContrato { titulo: string; texto: string }

function blocoDeAprendizados(licoes: LicaoContrato[]): string {
  if (!licoes.length) return ''
  const itens = licoes.map((l, i) => `<aprendizado n="${i + 1}" titulo="${l.titulo.replace(/"/g, "'")}">\n${l.texto.trim()}\n</aprendizado>`)
  return `

<aprendizados_da_agencia>
A agência revisou contratos gerados antes e registrou os ajustes abaixo. Eles valem MAIS que o texto do contrato-modelo: quando um aprendizado trata de uma cláusula ou assunto, siga a redação e a regra dele, adaptando só o que depende deste projeto (serviços, quantidades). Quando o aprendizado traz uma cláusula inteira, use essa redação no lugar da do modelo. Aprendizado sobre serviço que este projeto não contrata não se aplica. Os tokens {{...}} que aparecem neles são os mesmos da lista permitida.
${itens.join('\n')}
</aprendizados_da_agencia>`
}

export const SISTEMA_CONTRATO = `Você é advogado(a) brasileiro(a) especialista em contratos de prestação de serviços de marketing digital e redige para a agência (o CONTRATADO). Sua tarefa é adaptar o contrato-modelo da agência a um projeto específico, produzindo as cláusulas finais prontas para assinatura.

Princípios:
- O modelo é a base aprovada pela agência. Preserve sua estrutura, sua linguagem e todas as proteções do CONTRATADO: aprovação tácita em 24 horas, multa moratória e juros, suspensão por atraso, multa compensatória de 50% na rescisão sem justa causa, aviso prévio de 30 dias, limite de 2 rodadas de ajuste por conteúdo, quantidades mensais que não se acumulam, despesas de captação por conta da CONTRATANTE, renovação mediante confirmação com termo aditivo para mudança de condições, obrigação de meio, limitação de responsabilidade, regras de captação e reagendamento, pausas, confidencialidade, direitos autorais, foro. Nunca enfraqueça, suavize ou remova uma proteção da agência que continue aplicável.
- Adapte o escopo ao que foi contratado. Serviço não contratado sai do objeto e das subcláusulas que só existem por causa dele (por exemplo, sem landing page: tire a menção no 1.1, as alíneas, a subcláusula 1.3 inteira, o 2.1.1, o 2.1.2, o 3.6 e o 4.8 na parte da landing, o 6.5; sem tráfego pago: tire a alínea do objeto, a subcláusula 1.4 inteira e as menções a anúncios e campanhas onde perderem sentido; sem captações: ajuste 1.1, 1.6 e a Cláusula Décima Quinta). Serviço não contratado deve aparecer, quando fizer sentido, na lista de serviços não inclusos (1.7).
- Os detalhes do projeto são o que torna este contrato próprio deste cliente. Transforme cada detalhe relevante em redação contratual: inclua alíneas no objeto, crie subcláusulas ou cláusulas específicas (com obrigações, prazos, limites e responsabilidades claros) e ajuste o que for necessário para que nada do que foi combinado fique fora do contrato nem contradiga o restante. Sempre redija de forma a proteger o CONTRATADO, com termos precisos e verificáveis, sem promessas de resultado.
- Ao incluir ou remover cláusulas, subcláusulas ou alíneas, renumere tudo em sequência e corrija as remissões internas (por exemplo, "conforme a Cláusula Segunda"). Cláusulas são nomeadas por extenso em maiúsculas (PRIMEIRA, SEGUNDA, … TRIGÉSIMA TERCEIRA, TRIGÉSIMA QUARTA…).
- Nunca invente valores, datas, percentuais novos sobre dinheiro do cliente, nomes ou documentos. Todo valor do projeto é escrito somente com os tokens abaixo, exatamente como aparecem, com chaves duplas. Os tokens já trazem "R$" e o valor por extenso: não escreva "R$" antes deles nem repita o extenso.
- Português do Brasil, registro jurídico formal, claro e direto.

Tokens permitidos: ${TOKENS_CONTRATO.map(t => `{{${t}}}`).join(', ')}.
- {{CRONOGRAMA}} vira uma lista de linhas (parcelas, landing page quando houver e valor total). Escreva-o sozinho em uma linha, logo após o parágrafo que apresenta o cronograma.
- {{CONTRATANTE}} é a razão social do cliente.

Formato da resposta (obrigatório):
- Responda apenas com as cláusulas, da Cláusula Primeira até a última. Nada antes, nada depois: sem título do contrato, sem qualificação das partes, sem local e data, sem assinaturas, sem comentários seus.
- Título de cláusula em linha própria começando com "## " (ex.: "## CLÁUSULA PRIMEIRA – DO OBJETO").
- Título de subcláusula com título próprio em linha começando com "### " (ex.: "### 1.2. – DA APROVAÇÃO DOS CONTEÚDOS").
- Cada item numerado ou alínea em seu próprio parágrafo, separado por uma linha em branco.
- Sem negrito, itálico, listas com marcadores ou qualquer outra marcação.`

function simNao(v: boolean): string { return v ? 'sim' : 'não' }

export function pedidoDoContrato(p: ProjetoContrato): string {
  const servicos = [
    `- Gestão de redes sociais (Instagram e Facebook), planejamento, legendas e publicação: ${simNao(p.socialMedia)}`,
    `- Vídeos por mês: ${p.videos > 0 ? `${p.videos} (use {{QTD_VIDEOS}})` : 'nenhum'}`,
    `- Posts com design por mês: ${p.posts > 0 ? `${p.posts} (use {{QTD_POSTS}})` : 'nenhum'}`,
    `- Captações presenciais por mês: ${p.captacoes > 0 ? `${p.captacoes} (use {{QTD_CAPTACOES}})` : 'nenhuma'}`,
    `- Gestão de tráfego pago (Meta Ads): ${simNao(p.trafego)}`,
    `- Landing page: ${p.landing ? `sim (valor em {{VALOR_LANDING}}${p.pagamentoLanding.trim() ? `; condição de pagamento: ${p.pagamentoLanding.trim()}` : ''})` : 'não'}`,
  ]
  return `<contrato_modelo>
${MODELO_CLAUSULAS}
</contrato_modelo>

<projeto>
Cliente (nome comercial): ${p.cliente}
Segmento: ${p.segmento || 'não informado'}
Cidade: ${p.cidade || 'não informada'}
Prazo: ${p.prazoMeses} meses (use {{PRAZO_MESES}})

Serviços contratados:
${servicos.join('\n')}

Serviços adicionais combinados:
${p.servicosExtras.trim() || 'nenhum'}

Detalhes do projeto:
${p.detalhes.trim() || 'nenhum detalhe adicional'}
</projeto>${blocoDeAprendizados(p.licoes)}

Redija as cláusulas finais do contrato deste projeto.`
}
