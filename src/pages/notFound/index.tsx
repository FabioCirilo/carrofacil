import { Link } from 'react-router'
import { FiHome } from 'react-icons/fi'
import Container from '../../components/container'

export default function NotFound() {
  return (
    <Container>
      <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center py-10 text-center">
        <p className="text-7xl font-bold text-blue-600 sm:text-8xl">404</p>

        <h1 className="mt-4 text-2xl font-bold text-slate-900 sm:text-3xl">
          Página não encontrada
        </h1>

        <p className="mt-2 max-w-md text-slate-500">
          A página que procura não existe ou foi movida. Verifique o endereço ou
          volte à página inicial.
        </p>

        <Link
          to="/"
          className="mt-8 flex h-11 items-center gap-2 rounded-full bg-blue-600 px-6 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          <FiHome size={18} />
          Voltar à página inicial
        </Link>
      </div>
    </Container>
  )
}
