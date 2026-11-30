import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { FiSearch, FiMapPin } from 'react-icons/fi'
import { toast } from 'react-toastify'
import Container from '../../components/container'
import { supabase } from '../../service/supabaseClient'
import { Link } from 'react-router'

interface CarProps {
  id: string
  name: string
  model: string
  year: string
  km: number
  price: number
  city: string
  images: { path: string; url: string }[]
}

const formatPrice = (value: number) =>
  new Intl.NumberFormat('pt-AO', {
    style: 'currency',
    currency: 'AOA',
    maximumFractionDigits: 0
  }).format(value)

// busca os carros; se houver texto, filtra pelo nome
async function getCars(search = '') {
  let query = supabase
    .from('cars')
    .select('id, name, model, year, km, price, city, images')
    .order('created_at', { ascending: false })

  if (search.trim() !== '') {
    query = query.ilike('name', `%${search.trim()}%`)
  }

  return await query
}

export default function Home() {
  const [input, setInput] = useState('')
  const [cars, setCars] = useState<CarProps[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadCars() {
      const { data, error } = await getCars()

      if (error) {
        console.log(error)
        toast.error('Erro ao carregar os carros')
      } else {
        setCars(data as CarProps[])
      }
      setLoading(false)
    }

    loadCars()
  }, [])

  async function handleSearch(e: FormEvent) {
    e.preventDefault()
    setLoading(true)

    const { data, error } = await getCars(input)

    if (error) {
      console.log(error)
      toast.error('Erro ao pesquisar')
    } else {
      setCars(data as CarProps[])
    }
    setLoading(false)
  }

  return (
    <Container>
      <section className="py-10 sm:py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            Encontre o carro <span className="text-blue-600">ideal</span>
          </h1>
          <p className="mt-3 text-slate-500">
            Pesquise pelo nome e descubra as melhores ofertas.
          </p>

          <form
            onSubmit={handleSearch}
            className="mt-8 flex items-center gap-2 rounded-full border border-slate-200 bg-white p-2 shadow-sm transition focus-within:border-blue-600 focus-within:ring-4 focus-within:ring-blue-100"
          >
            <FiSearch size={20} className="ml-3 shrink-0 text-slate-400" />
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Digite o nome do carro"
              className="h-10 w-full bg-transparent px-1 text-slate-900 outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              className="h-10 shrink-0 cursor-pointer rounded-full bg-blue-600 px-6 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              Buscar
            </button>
          </form>
        </div>
      </section>

      <h2 className="text-center text-xl font-bold text-slate-900 sm:text-2xl">
        Carros novos e usados em Luanda
      </h2>

      {loading && (
        <p className="py-10 text-center text-slate-500">A carregar...</p>
      )}

      {!loading && cars.length === 0 && (
        <p className="py-10 text-center text-slate-500">
          Nenhum carro encontrado.
        </p>
      )}

      <main className="grid grid-cols-1 gap-6 py-8 sm:grid-cols-2 lg:grid-cols-3">
        {cars.map(car => (
          <Link key={car.id} to={`/car/${car.id}`}>
            <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="aspect-4/3 overflow-hidden bg-slate-100">
                {car.images?.[0] && (
                  <img
                    src={car.images[0].url}
                    alt={`Imagem do ${car.name}`}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                )}
              </div>

              <div className="p-4">
                <p className="truncate text-lg font-bold text-slate-900">
                  {car.name}
                </p>
                <p className="truncate text-sm text-slate-500">{car.model}</p>

                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="text-sm text-slate-500">
                    {car.year} | {car.km.toLocaleString('pt-AO')} Km
                  </span>
                  <strong className="text-lg text-blue-600">
                    {formatPrice(car.price)}
                  </strong>
                </div>

                <div className="mt-4 flex items-center gap-1.5 border-t border-slate-100 pt-3 text-sm text-slate-500">
                  <FiMapPin size={16} className="shrink-0" />
                  <span>{car.city}</span>
                </div>
              </div>
            </article>
          </Link>
        ))}
      </main>
    </Container>
  )
}
