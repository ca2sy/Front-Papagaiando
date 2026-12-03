import papagaiandoImg from "../assets/papagaiando.jpg";

export function Spinner({ tamanho = 20, className = "" }) {
  return (
    <span
      role="status"
      aria-label="Carregando"
      className={`inline-block shrink-0 animate-spin rounded-full border-[3px] border-current border-t-transparent ${className}`}
      style={{ width: tamanho, height: tamanho }}
    />
  );
}

function BlocoSkeleton({ className = "" }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-[#D9E7F5] ${className}`}
    />
  );
}

function SkeletonPerfis() {
  return (
    <>
      <BlocoSkeleton className="mb-8 h-4 w-28" />
      <BlocoSkeleton className="mb-3 h-10 w-72 max-w-full" />
      <BlocoSkeleton className="h-5 w-96 max-w-full" />
      <div className="mt-8 grid grid-cols-1 gap-5 py-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="flex min-h-64 flex-col items-center justify-between rounded-3xl border-2 border-[#365FB3]/10 bg-white px-5 py-7"
          >
            <div className="flex flex-1 flex-col items-center justify-center gap-4">
              <BlocoSkeleton className="h-28 w-28 rounded-full" />
              <BlocoSkeleton className="h-6 w-36 max-w-full" />
            </div>
            <BlocoSkeleton className="mt-4 h-4 w-28" />
          </div>
        ))}
      </div>
    </>
  );
}

function SkeletonCategorias() {
  return (
    <>
      <BlocoSkeleton className="mb-5 h-4 w-28" />
      <BlocoSkeleton className="mb-7 h-10 w-64 max-w-full" />
      <div className="mb-10 rounded-3xl bg-[#CFE5F5] p-4 sm:p-5">
        <BlocoSkeleton className="mb-4 h-6 w-44" />
        <div className="flex gap-3 overflow-hidden">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="min-w-0 shrink-0 basis-[calc((100%-0.75rem)/2)] rounded-2xl bg-white p-3 sm:basis-[calc((100%-1.5rem)/3)] lg:basis-[calc((100%-3rem)/5)] 2xl:basis-[calc((100%-3.75rem)/6)]"
            >
              <BlocoSkeleton className="aspect-square w-full rounded-2xl" />
              <BlocoSkeleton className="mx-auto mt-3 h-4 w-2/3" />
            </div>
          ))}
        </div>
      </div>
      <BlocoSkeleton className="mb-6 h-8 w-40" />
      <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index}>
            <BlocoSkeleton className="aspect-[5/3] w-full rounded-2xl border-2 border-[#365FB3]/25" />
            <BlocoSkeleton className="mx-auto mt-3 h-5 w-2/3" />
          </div>
        ))}
      </div>
    </>
  );
}

function SkeletonBotoes() {
  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-4">
        <BlocoSkeleton className="h-4 w-24" />
        <BlocoSkeleton className="h-12 w-36 rounded-xl" />
      </div>
      <BlocoSkeleton className="mb-3 h-10 w-72 max-w-full" />
      <BlocoSkeleton className="mb-8 h-5 w-56 max-w-full" />
      <div className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:gap-x-7 lg:gap-y-10">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index}>
            <BlocoSkeleton className="aspect-square w-full rounded-xl border-2 border-transparent shadow-md" />
            <div className="mt-3 flex items-center justify-between gap-2">
              <BlocoSkeleton className="h-4 w-2/3" />
              <BlocoSkeleton className="h-6 w-6 shrink-0 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function SkeletonFormulario() {
  return (
    <>
      <BlocoSkeleton className="mb-5 h-4 w-24" />
      <BlocoSkeleton className="mb-8 h-10 w-72 max-w-full" />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
        <div className="rounded-3xl bg-white p-6 sm:p-8">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="mb-6 last:mb-0">
              <BlocoSkeleton className="mb-3 h-5 w-36" />
              <BlocoSkeleton className="h-12 w-full rounded-xl" />
            </div>
          ))}
          <div className="mt-8 flex gap-3">
            <BlocoSkeleton className="h-12 w-40 rounded-xl" />
            <BlocoSkeleton className="h-12 w-32 rounded-xl" />
          </div>
        </div>
        <div className="rounded-3xl bg-[#CFE5F5] p-6 sm:p-8">
          <BlocoSkeleton className="mb-5 h-6 w-28" />
          <BlocoSkeleton className="aspect-square w-full rounded-2xl" />
          <BlocoSkeleton className="mx-auto mt-4 h-5 w-2/3" />
        </div>
      </div>
    </>
  );
}

const skeletonsPorTipo = {
  perfis: SkeletonPerfis,
  categorias: SkeletonCategorias,
  botoes: SkeletonBotoes,
  formulario: SkeletonFormulario,
};

export default function TelaCarregando({
  texto = "Carregando...",
  tipo = "formulario",
}) {
  const Skeleton = skeletonsPorTipo[tipo] || SkeletonFormulario;

  return (
    <div
      role="status"
      aria-label={texto}
      className="min-h-screen bg-[#F8F5F3] font-['Poppins']"
    >
      <div aria-hidden="true">
        <header className="bg-[#365FB3] shadow-sm">
          <div className="mx-auto flex items-center justify-between px-5 py-3 sm:px-8">
            <div className="flex items-center gap-3">
              <img
                src={papagaiandoImg}
                alt=""
                className="h-11 w-11 rounded-xl object-cover"
              />
              <BlocoSkeleton className="h-6 w-36 bg-white/25" />
            </div>
            <BlocoSkeleton className="h-9 w-28 rounded-full bg-white/25" />
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl px-5 pb-12 pt-8 sm:px-8 sm:pt-10">
          <Skeleton />
        </main>
      </div>
    </div>
  );
}