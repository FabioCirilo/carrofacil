import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { FiArrowLeft, FiMapPin } from 'react-icons/fi'
import { FaWhatsapp } from 'react-icons/fa'
import Container from '../../components/container'
import { supabase } from '../../service/supabaseClient'

interface CarProps {
  id: string
  name: string
  model: string
  year: string
  km: number
  price: number
  city: string
  whatsapp: string
  description: string
  images: { path: string; url: string }[]
}

const formatPrice = (value: number) =>
  new Intl.NumberFormat('pt-AO', {
    style: 'currency',
    currency: 'AOA',
    maximumFractionDigits: 0
  }).format(value)

export default function CarDetails() {
  const { id } = useParams()
  const [car, setCar] = useState<CarProps | null>(null)
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(0)

  useEffect(() => {
    async function loadCar() {
      const { data, error } = await supabase
        .from('cars')
        .select('*')
        .eq('id', id)
        .single()

      if (error) {
        console.log(error)
      } else {
        setCar(data as CarProps)
      }
      setLoading(false)
    }

    loadCar()
  }, [id])

  if (loading) {
    return (
      <Container>
        <p className="py-20 text-center text-slate-500">A carregar...</p>
      </Container>
    )
  }

  if (!car) {
    return (
      <Container>
        <div className="py-20 text-center">
          <p className="text-slate-500">Anúncio não encontrado.</p>
          <Link
            to="/"
            className="mt-2 inline-block font-medium text-blue-600 hover:underline"
          >
            Voltar à página inicial
          </Link>
        </div>
      </Container>
    )
  }

  const message = encodeURIComponent(
    `Olá! Vi o anúncio do ${car.name} no CarroFacil e tenho interesse.`
  )

  return (
    <Container>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-600"
      >
        <FiArrowLeft size={18} />
        Voltar
      </Link>

      <div className="grid gap-8 py-6 lg:grid-cols-2">
        {/* Fotos */}
        <div>
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            {car.images?.[selected] && (
              <img
                src={car.images[selected].url}
                alt={car.name}
                className="h-full w-full object-cover"
              />
            )}
          </div>

          {car.images?.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
              {car.images.map((image, index) => (
                <button
                  key={image.path}
                  onClick={() => setSelected(index)}
                  className={`aspect-square cursor-pointer overflow-hidden rounded-xl border-2 transition ${
                    selected === index
                      ? 'border-blue-600'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={image.url}
                    alt={`${car.name} ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Informações */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">{car.name}</h1>
          <p className="text-slate-500">{car.model}</p>

          <strong className="mt-4 block text-3xl text-blue-600">
            {formatPrice(car.price)}
          </strong>

          <div className="mt-6 grid grid-cols-2 gap-4 border-y border-slate-100 py-4">
            <div>
              <p className="text-xs text-slate-400">Ano</p>
              <p className="font-medium text-slate-900">{car.year}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Quilometragem</p>
              <p className="font-medium text-slate-900">
                {car.km.toLocaleString('pt-AO')} Km
              </p>
            </div>
            <div className="col-span-2">
              <p className="text-xs text-slate-400">Cidade</p>
              <p className="flex items-center gap-1.5 font-medium text-slate-900">
                <FiMapPin size={16} />
                {car.city}
              </p>
            </div>
          </div>

          <h2 className="mt-6 font-semibold text-slate-900">Descrição</h2>
          <p className="mt-2 whitespace-pre-line text-slate-600">
            {car.description}
          </p>

          <a
            href={`https://wa.me/${car.whatsapp}?text=${message}`}
            target="_blank"
            rel="noreferrer"
            className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-green-500 font-medium text-white transition hover:bg-green-600"
          >
            <FaWhatsapp size={22} />
            Conversar no WhatsApp
          </a>
        </div>
      </div>
    </Container>
  )
}
