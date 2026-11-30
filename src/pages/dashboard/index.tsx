import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { FiTrash2, FiMapPin, FiPlus } from 'react-icons/fi'
import { toast } from 'react-toastify'
import Container from '../../components/container'
import PainelHeader from '../../components/painelHeader'
import { supabase } from '../../service/supabaseClient'
import { useAuth } from '../../contexts/auth/useAuth'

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

export default function Dashboard() {
  const { user } = useAuth()
  const [cars, setCars] = useState<CarProps[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return

    async function loadCars() {
      const { data, error } = await supabase
        .from('cars')
        .select('id, name, model, year, km, price, city, images')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })

      if (error) {
        console.log(error)
        toast.error('Erro ao carregar os seus anúncios')
      } else {
        setCars(data as CarProps[])
      }
      setLoading(false)
    }

    loadCars()
  }, [user])

  async function handleDelete(car: CarProps) {
    if (!window.confirm(`Apagar o anúncio "${car.name}"?`)) return

    // 1. apagar as fotos do Storage
    const paths = car.images.map(image => image.path)
    if (paths.length > 0) {
      const { error } = await supabase.storage.from('cars').remove(paths)
      if (error) console.log(error)
    }

    // 2. apagar o carro da tabela
    const { error } = await supabase.from('cars').delete().eq('id', car.id)

    if (error) {
      console.log(error)
      toast.error('Erro ao apagar o anúncio')
      return
    }

    setCars(prev => prev.filter(item => item.id !== car.id))
    toast.success('Anúncio apagado')
  }

  return (
    <Container>
      <PainelHeader />

      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
          Os meus anúncios
        </h1>
        <Link
          to="/dashboard/new"
          className="flex h-10 items-center gap-2 rounded-full bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          <FiPlus size={18} />
          <span className="hidden sm:inline">Novo carro</span>
        </Link>
      </div>

      {loading && (
        <p className="py-10 text-center text-slate-500">A carregar...</p>
      )}

      {!loading && cars.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-slate-500">Ainda não tem anúncios.</p>
          <Link
            to="/dashboard/new"
            className="mt-2 inline-block font-medium text-blue-600 hover:underline"
          >
            Cadastrar o primeiro carro
          </Link>
        </div>
      )}

      <main className="grid grid-cols-1 gap-6 py-8 sm:grid-cols-2 lg:grid-cols-3">
        {cars.map(car => (
          <Link key={car.id} to={`/car/${car.id}`}>
            <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <button
                onClick={() => handleDelete(car)}
                aria-label="Apagar anúncio"
                className="absolute right-3 top-3 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 text-slate-700 shadow transition hover:bg-red-50 hover:text-red-600"
              >
                <FiTrash2 size={18} />
              </button>

              <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                {car.images?.[0] && (
                  <img
                    src={car.images[0].url}
                    alt={`Imagem do ${car.name}`}
                    className="h-full w-full object-cover"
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
