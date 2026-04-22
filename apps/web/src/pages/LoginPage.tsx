import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/lib/auth";
import { ApiError } from "@/lib/api";

const schema = z.object({
  documento: z.string().min(3),
  password: z.string().min(6),
  remember: z.boolean().optional(),
});

type FormValues = z.infer<typeof schema>;

export function LoginPage(): React.ReactElement {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { remember: true } });

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    try {
      await login(values.documento, values.password);
      navigate("/dashboard");
    } catch (e) {
      if (e instanceof ApiError) setError(e.message);
      else setError("No fue posible iniciar sesión.");
    }
  });

  return (
    <div className="sovereign-bg flex min-h-screen flex-col font-sans">
      <main className="flex flex-grow items-center justify-center p-6">
        <div className="grid w-full max-w-5xl grid-cols-1 overflow-hidden border border-outline-variant/10 bg-surface-container-lowest shadow-cloud lg:grid-cols-12">
          <div className="sovereign-gradient relative hidden flex-col justify-between overflow-hidden p-16 lg:col-span-7 lg:flex">
            <div className="relative z-10">
              <div className="mb-12 flex items-center gap-4">
                <div className="h-20 w-20 rounded-full bg-white/10" />
                <div className="border-l border-white/20 pl-6">
                  <h1 className="font-headline text-3xl font-extrabold leading-none tracking-tighter text-white">
                    ARCHIVO
                    <br />
                    SOBERANO
                  </h1>
                  <p className="mt-2 text-xs font-label uppercase tracking-[0.2em] text-blue-200">
                    Gestión Territorial Nacional
                  </p>
                </div>
              </div>
              <div className="max-w-md">
                <h2 className="mb-6 text-5xl font-extrabold leading-tight tracking-tighter text-white">
                  Protegiendo la integridad del territorio.
                </h2>
                <div className="mb-8 h-1 w-20 bg-secondary" />
                <p className="text-lg font-light leading-relaxed text-white/80">
                  Acceso restringido al Sistema de Gestión Territorial Soberano. Todo ingreso es monitoreado y
                  registrado bajo normativas de seguridad institucional.
                </p>
              </div>
            </div>
            <div className="relative z-10 flex items-center gap-4 text-[10px] font-label uppercase tracking-widest text-white/60">
              <span>República del Paraguay</span>
              <span className="h-1 w-1 rounded-full bg-white/40" />
              <span>Administración Central</span>
            </div>
          </div>
          <div className="col-span-1 flex flex-col justify-center bg-surface-container-lowest p-8 lg:col-span-5 lg:p-16">
            <div className="mb-10">
              <h3 className="mb-2 font-headline text-2xl font-bold tracking-tight text-on-surface">
                Iniciar sesión
              </h3>
              <p className="text-sm text-on-surface-variant">
                Ingrese sus credenciales institucionales para continuar.
              </p>
            </div>
            {error && (
              <div className="mb-8 flex items-start gap-3 border-l-4 border-secondary bg-error-container p-4">
                <span className="material-symbols-outlined text-secondary" style={{ fontSize: 20 }}>
                  report
                </span>
                <div>
                  <p className="text-sm font-bold text-on-error-container">Error de acceso</p>
                  <p className="mt-0.5 text-xs text-on-error-container/80">{error}</p>
                </div>
              </div>
            )}
            <form className="space-y-6" onSubmit={onSubmit}>
              <div>
                <label
                  className="mb-2 block text-xs font-bold uppercase tracking-wider text-on-surface-variant"
                  htmlFor="documento"
                >
                  Documento de identidad
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-outline">
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                      badge
                    </span>
                  </div>
                  <input
                    id="documento"
                    className="block w-full border-none bg-surface py-4 pl-11 pr-4 text-sm text-on-surface placeholder:text-outline/50 focus:ring-2 focus:ring-primary-container"
                    placeholder="Ej: 1234567"
                    {...register("documento")}
                  />
                </div>
              </div>
              <div>
                <label
                  className="mb-2 block text-xs font-bold uppercase tracking-wider text-on-surface-variant"
                  htmlFor="password"
                >
                  Contraseña
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-outline">
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                      lock
                    </span>
                  </div>
                  <input
                    id="password"
                    type="password"
                    className="block w-full border-none bg-surface py-4 pl-11 pr-4 text-sm text-on-surface placeholder:text-outline/50 focus:ring-2 focus:ring-primary-container"
                    placeholder="••••••••"
                    {...register("password")}
                  />
                </div>
              </div>
              <div className="flex items-center justify-between pt-2">
                <label className="flex cursor-pointer items-center gap-2">
                  <input type="checkbox" className="h-4 w-4 rounded-none border-outline-variant" {...register("remember")} />
                  <span className="text-xs text-on-surface-variant">Recordar sesión</span>
                </label>
              </div>
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full items-center justify-center gap-2 bg-primary px-6 py-4 text-sm font-bold uppercase tracking-[0.1em] text-white shadow-sm transition-all hover:bg-primary-container disabled:opacity-60"
                >
                  Ingresar al sistema
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                    login
                  </span>
                </button>
              </div>
            </form>
            <div className="mt-12 border-t border-surface-container-high pt-8">
              <p className="text-center text-[10px] font-label uppercase leading-relaxed tracking-widest text-outline">
                Sistema Nacional de Gestión Territorial
                <br />
                © {new Date().getFullYear()} Soberanía Territorial Paraguay
              </p>
            </div>
          </div>
        </div>
      </main>
      <footer className="p-6 text-center">
        <div className="mx-auto flex max-w-md flex-col items-center gap-2">
          <div className="flex items-center gap-1.5 text-on-surface-variant">
            <span className="material-symbols-outlined text-[14px]">verified_user</span>
            <span className="text-[10px] font-label uppercase tracking-tighter">Conexión segura</span>
          </div>
          <p className="max-w-xs text-[9px] leading-tight text-outline/60">
            El acceso no autorizado puede estar penado conforme a la normativa vigente en la República del
            Paraguay.
          </p>
        </div>
      </footer>
    </div>
  );
}
