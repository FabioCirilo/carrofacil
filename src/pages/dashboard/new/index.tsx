import { FiUpload } from 'react-icons/fi'
import Container from '../../../components/container'
import PainelHeader from '../../../components/painelHeader'
import { useForm } from 'react-hook-form'
import z from 'zod'
import Input from '../../../components/input'
import { zodResolver } from '@hookform/resolvers/zod'
import { supabase } from '../../../service/supabaseClient'
import { toast } from 'react-toastify'
import { useState } from 'react'

const schema = z.object({
  name: z.string().nonempty('Nome de carro e obrigatorio'),
  model: z.string().nonempty('O modelo do carro é obrigatorio'),
  years: z.string().nonempty('O ano do carro é obrigatorio'),
  km: z
    .string()
    .nonempty('A quilometragem e obrigatoria')
    .refine(v => !isNaN(Number(v)), { message: 'Digite apenas números' }),
  valor: z
    .string()
    .nonempty('o valor é obrigatorio')
    .refine(v => !isNaN(Number(v)), { message: 'Digite apenas números' }),
  city: z.string().nonempty('Informe a cidade'),
  whatsapp: z
    .string()
    .min(1, 'O telefone é obrigatoria')
    .refine(value => /^(\d{10,12})$/.test(value), {
      message: 'Numero de telefone invalido'
    }),
  descricao: z.string().nonempty('A descrição é obrigatório')
})

type FormData = z.infer<typeof schema>

const labelClass = 'mb-1.5 block text-sm font-medium text-slate-700'
const boxClass =
  'flex h-11 items-center rounded-xl border border-slate-200 bg-white px-3 transition focus-within:border-blue-600 focus-within:ring-4 focus-within:ring-blue-100'

export default function New() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: 'onChange'
  })

  const [loading, setLoading] = useState(false)

  async function onSubmit(data: FormData) {
    setLoading(true)

    const { error } = await supabase.from('cars').insert({
      name: data.name,
      model: data.model,
      year: data.years,
      km: Number(data.km),
      price: Number(data.valor),
      city: data.city,
      whatsapp: data.whatsapp,
      description: data.descricao
    })

    setLoading(false)

    if (error) {
      console.log(error)
      toast.error('Erro ao cadastrar o carro')
      return
    }

    toast.success('Carro cadastrado com sucesso')
    reset()
  }

  return (
    <Container>
      <PainelHeader />

      <div className="flex w-full flex-col gap-3 sm:flex-row">
        <label className="flex h-32 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-white text-slate-500 transition hover:border-blue-600 hover:bg-blue-50 hover:text-blue-600 sm:w-48">
          <FiUpload size={24} />
          <span className="text-sm font-medium">Adicionar foto</span>
          <input type="file" accept="image/*" className="hidden" />
        </label>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-4 mb-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="name" className={labelClass}>
              Nome do carro
            </label>
            <div className={boxClass}>
              <Input
                type="text"
                name="name"
                placeholder="Ex: Toyota Corolla"
                error={errors.name?.message}
                register={register}
              />
            </div>
          </div>

          <div>
            <label htmlFor="model" className={labelClass}>
              Modelo
            </label>
            <div className={boxClass}>
              <Input
                type="text"
                name="model"
                placeholder="Ex: 1.8 XEi Automático"
                error={errors.model?.message}
                register={register}
              />
            </div>
          </div>

          <div>
            <label htmlFor="years" className={labelClass}>
              Ano
            </label>
            <div className={boxClass}>
              <Input
                type="text"
                name="years"
                placeholder="Ex: 2022/2023"
                error={errors.years?.message}
                register={register}
              />
            </div>
          </div>

          <div>
            <label htmlFor="km" className={labelClass}>
              Quilometragem
            </label>
            <div className={boxClass}>
              <Input
                type="text"
                name="km"
                placeholder="Ex: 25000"
                error={errors.km?.message}
                register={register}
              />
            </div>
          </div>

          <div>
            <label htmlFor="valor" className={labelClass}>
              Valor
            </label>
            <div className={boxClass}>
              <Input
                type="text"
                name="valor"
                placeholder="Ex: 20000000"
                error={errors.valor?.message}
                register={register}
              />
            </div>
          </div>

          <div>
            <label htmlFor="city" className={labelClass}>
              Cidade
            </label>
            <div className={boxClass}>
              <Input
                type="text"
                name="city"
                placeholder="Ex: Kinaxixe, Luanda"
                error={errors.city?.message}
                register={register}
              />
            </div>
          </div>

          <div>
            <label htmlFor="whatsapp" className={labelClass}>
              WhatsApp
            </label>
            <div className={boxClass}>
              <Input
                type="tel"
                name="whatsapp"
                placeholder="Ex: 244923456789"
                error={errors.whatsapp?.message}
                register={register}
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="descricao" className={labelClass}>
              Descrição
            </label>
            <textarea
              id="descricao"
              rows={5}
              placeholder="Descreva o carro: estado, extras, histórico..."
              className="w-full resize-none rounded-xl border border-slate-200 bg-white p-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              {...register('descricao')}
            />
            {errors.descricao && (
              <p className="text-sm text-red-600">{errors.descricao.message}</p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-6 h-11 w-full rounded-xl bg-blue-600 font-medium text-white transition hover:bg-blue-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
        >
          {loading ? 'A cadastrar...' : 'Cadastrar carro'}
        </button>
      </form>
    </Container>
  )
}
