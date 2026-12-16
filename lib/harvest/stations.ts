/**
 * Every station a Lisbon drop may send somebody to (2026-12-16).
 *
 * The weekly harvest (scripts/events.mts) writes its own rows, with no person reading them,
 * so the station a model names has to be one that exists. A row whose station is not on
 * this list is refused, not corrected: the template teaches "which line goes to X?" and an
 * invented X is the worst thing the pipeline could put in somebody's mouth.
 *
 * The four metro lines in full, the Cascais and Sintra lines, and the main interchanges.
 */
const METRO = [
  // Azul
  'Reboleira', 'Amadora Este', 'Alfornelos', 'Pontinha', 'Carnide', 'Colégio Militar', 'Alto dos Moinhos',
  'Laranjeiras', 'Jardim Zoológico', 'Praça de Espanha', 'São Sebastião', 'Parque', 'Marquês de Pombal',
  'Avenida', 'Restauradores', 'Baixa-Chiado', 'Terreiro do Paço', 'Santa Apolónia',
  // Amarela
  'Rato', 'Picoas', 'Saldanha', 'Campo Pequeno', 'Entre Campos', 'Cidade Universitária', 'Campo Grande',
  'Quinta das Conchas', 'Lumiar', 'Ameixoeira', 'Senhor Roubado', 'Odivelas',
  // Verde
  'Cais do Sodré', 'Rossio', 'Martim Moniz', 'Intendente', 'Anjos', 'Arroios', 'Alameda', 'Areeiro', 'Roma',
  'Alvalade', 'Telheiras',
  // Vermelha
  'Olaias', 'Bela Vista', 'Chelas', 'Olivais', 'Cabo Ruivo', 'Oriente', 'Moscavide', 'Encarnação', 'Aeroporto',
]
const TRAIN = [
  // Cascais line
  'Santos', 'Alcântara-Mar', 'Belém', 'Algés', 'Cruz Quebrada', 'Caxias', 'Paço de Arcos', 'Santo Amaro',
  'Oeiras', 'Carcavelos', 'Parede', 'São Pedro do Estoril', 'São João do Estoril', 'Estoril', 'Monte Estoril',
  'Cascais',
  // Sintra line and the interchanges
  'Campolide', 'Benfica', 'Amadora', 'Queluz-Belas', 'Cacém', 'Sintra', 'Sete Rios', 'Entrecampos',
  'Roma-Areeiro', 'Alcântara-Terra',
]
export const STATIONS: readonly string[] = [...new Set([...METRO, ...TRAIN])]

const fold = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]+/g, ' ').trim()

/** The station's own spelling, or null when it is not a real one. "Colegio Militar/Luz" → "Colégio Militar". */
export function realStation(name: string | undefined | null): string | null {
  if (!name) return null
  const want = fold(name.split('/')[0].replace(/^(metro|estação|station)\s+/i, ''))
  return STATIONS.find((s) => fold(s) === want) ?? null
}
