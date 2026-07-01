import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-50 p-4 font-sans">
      {/* Clean Light branding elements */}
      <div className="flex items-center gap-2 mb-6">
        <div className="relative w-8 h-8 flex items-center justify-center">
          <svg className="w-7 h-7 text-purple-600" viewBox="0 0 100 100" fill="currentColor">
            <path d="M20,50 C20,30 35,15 50,15 C65,15 80,30 80,50 C80,70 65,85 50,85 C35,85 20,70 20,50 Z" opacity="0.15" />
            <path d="M35,50 C35,38 45,28 55,28 C65,28 75,38 75,50 C75,62 65,72 55,72 C45,72 35,62 35,50 Z" opacity="0.6" />
            <path d="M15,60 C25,40 40,25 60,25 C75,25 85,38 85,55 C85,68 75,78 60,78 C40,78 25,68 15,60 Z" fillRule="evenodd" />
          </svg>
        </div>
        <span className="font-bold text-xl tracking-tight text-slate-800">
          Course IQ
        </span>
      </div>

      <SignUp
        path="/sign-up"
        routing="path"
        signInUrl="/sign-in"
      />
    </div>
  );
}
