import { randomUUID } from 'crypto'
import { supabase } from '../database/db.js'

export const BUCKET_IMAGENS = 'publicacoes_imgs'
export const BUCKET_ANEXOS = 'publicacoes_anexos'

const EXTENSOES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
}

/**
 * Garante a existência dos buckets públicos de imagens e anexos no Supabase
 * Storage, ignorando erros caso já tenham sido criados anteriormente.
 */
export async function criarBuckets() {
  const buckets = ['publicacoes_imgs', 'publicacoes_anexos']

  for (const bucket of buckets) {
    const { error } = await supabase.storage.createBucket(bucket, { public: true });

    if (error && !error.message.toLowerCase().includes('already exists')) {
      throw error;
    }
  }
}

/**
 * Valida o mimetype (JPEG ou PNG), faz upload da imagem para o bucket no
 * Supabase Storage com nome único e retorna os metadados do arquivo.
 */
export async function enviarImagem(file) {
  const ext = EXTENSOES[file.mimetype]
  if (!ext) throw new Error('Tipo de arquivo não permitido')

  const path = `${randomUUID()}.${ext}`

  const { error } = await supabase.storage
    .from(BUCKET_IMAGENS)
    .upload(path, file.buffer, { contentType: file.mimetype })

  if (error) throw error
  return {
    path,
    titulo: Buffer.from(file.originalname, 'latin1').toString('utf8'),
    tipo: ext,
    tamanho: Math.round(file.size / 1024),
  }
}

/**
 * Valida se o arquivo é PDF, faz o upload para o bucket de anexos no
 * Supabase Storage com identificador único e retorna seus metadados.
 */
export async function enviarAnexo(file) {
  if (file.mimetype !== 'application/pdf') {
    throw new Error('Tipo de arquivo não permitido')
  }

  const path = `${randomUUID()}.pdf`

  const { error } = await supabase.storage
    .from(BUCKET_ANEXOS)
    .upload(path, file.buffer, { contentType: 'application/pdf' })

  if (error) throw error

  return {
    path,
    titulo: Buffer.from(file.originalname, 'latin1').toString('utf8'),
    tipo: 'pdf',
    tamanho: Math.round(file.size / 1024)
  }
}

/**
 * Retorna os dados de modelo pré-definido sem consultar o Storage ou anexa
 * a `url` pública da imagem armazenada no Supabase a partir de `imagem.path`.
 */
export function urlImagem(imagem) {
  if (!imagem) return null

  // Se for um modelo, devolve o identificador sem procurar no Storage
  if (imagem.modelo) return imagem

  if (!imagem.path) return null

  const { data } = supabase.storage
    .from(BUCKET_IMAGENS)
    .getPublicUrl(imagem.path)

  return { ...imagem, url: data.publicUrl }
}

/**
 * Retorna os dados do anexo acrescidos da `url` pública correspondente no
 * bucket de anexos do Supabase Storage, ou `null` se não houver `path`.
 */
export function urlAnexo(anexo) {
  if (!anexo?.path) return null

  const { data } = supabase.storage
    .from(BUCKET_ANEXOS)
    .getPublicUrl(anexo.path)

  return { ...anexo, url: data.publicUrl }
}

/** Remove do bucket de imagens no Supabase Storage o arquivo indicado por `path`. */
export async function removerImagem(path) {
  if (path) await supabase.storage.from(BUCKET_IMAGENS).remove([path])
}

/** Remove do bucket de anexos no Supabase Storage o arquivo indicado por `path`. */
export async function removerAnexo(path) {
  if (path) await supabase.storage.from(BUCKET_ANEXOS).remove([path])
}