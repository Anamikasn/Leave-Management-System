// // import { useAuth0 } from "@auth0/auth0-react";
// // import { useEffect } from "react";

// // export default function LoginForm() {
// //     const {
// //         loginWithRedirect,
// //         getAccessTokenSilently,
// //         isLoading,
// //         isAuthenticated
// //     } = useAuth0();

// //     useEffect(() => {
// //         async function getToken() {
// //             try {
// //                 const token = await getAccessTokenSilently();
// //                 console.log("Access token:", token);
// //             } catch (error) {
// //                 console.error("Failed to get access token:", error);
// //             }
// //         }

// //         if (isAuthenticated) {
// //             getToken();
// //         }
// //     }, [isAuthenticated, getAccessTokenSilently]);

// //     return (
// //         <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
// //             <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-lg">
// //                 <h1 className="text-3xl font-bold text-blue-600 text-center mb-2">
// //                     LeaveManager
// //                 </h1>

// //                 <h2 className="text-2xl font-semibold text-gray-800 mb-6">
// //                     Welcome Back!
// //                 </h2>

// //                 <button
// //                     type="button"
// //                     // onClick={() => loginWithRedirect()}
// //                     onClick={() => {
// //     console.log("Login button clicked");
// //     loginWithRedirect();
// // }}
// //                     disabled={isLoading}
// //                     className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
// //                 >
// //                     {isLoading ? "Loading..." : "Login"}
// //                 </button>

// //                 <p className="text-center text-gray-400 text-sm mt-6">
// //                     LeaveManager · Leave Management System
// //                 </p>
// //             </div>
// //         </div>
// //     );
// // }
// import { useAuth0 } from "@auth0/auth0-react";

// function LogoMark() {
//     return (
//         <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
//             <svg
//                 viewBox="0 0 24 24"
//                 className="h-6 w-6"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="1.8"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 aria-hidden="true"
//             >
//                 <rect x="3.5" y="5" width="17" height="15" rx="3" />
//                 <path d="M8 3v4M16 3v4M3.5 10h17" />
//                 <path d="m9.5 15 2 2 3.5-3.5" />
//             </svg>
//         </span>
//     );
// }

// function Feature({ children }: { children: React.ReactNode }) {
//     return (
//         <li className="flex items-center gap-3 text-sm text-stone-600">
//             <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
//                 <svg
//                     viewBox="0 0 20 20"
//                     className="h-3 w-3"
//                     fill="none"
//                     stroke="currentColor"
//                     strokeWidth="2.4"
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     aria-hidden="true"
//                 >
//                     <path d="m4.5 10.5 3.5 3.5 7.5-8" />
//                 </svg>
//             </span>
//             {children}
//         </li>
//     );
// }

// export default function LoginForm() {
//     const { loginWithRedirect, isLoading } = useAuth0();

//     return (
//         <main className="flex min-h-screen items-center justify-center bg-stone-50 p-4">
//             <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-8 shadow-sm sm:p-10">
//                 <LogoMark />

//                 <h1 className="mt-6 text-3xl font-semibold tracking-tight text-stone-900">
//                     Welcome to LeaveManager
//                 </h1>
//                 <p className="mt-2 text-stone-500">
//                     Log in to request time off and keep track of your leave.
//                 </p>

//                 <ul className="mt-6 space-y-3">
//                     <Feature>Request leave in a few clicks</Feature>
//                     <Feature>See your balance for every leave type</Feature>
//                     <Feature>Know the moment a request is decided</Feature>
//                 </ul>

//                 <button
//                     type="button"
//                     onClick={() => loginWithRedirect()}
//                     disabled={isLoading}
//                     className="mt-8 w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
//                 >
//                     {isLoading ? "Loading…" : "Log in"}
//                 </button>

//                 <p className="mt-6 text-center text-xs text-stone-400">
//                     LeaveManager &middot; Leave management system
//                 </p>
//             </div>
//         </main>
//     );
// }

import { useAuth0 } from "@auth0/auth0-react";

function LogoMark({ className = "h-11 w-11" }: { className?: string }) {
    return (
        <span
            className={`flex items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-white/20 ${className}`}
        >
            <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <rect x="3.5" y="5" width="17" height="15" rx="3" />
                <path d="M8 3v4M16 3v4M3.5 10h17" />
                <path d="m9.5 15 2 2 3.5-3.5" />
            </svg>
        </span>
    );
}

function Feature({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <li className="flex items-start gap-4">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-400/20 text-indigo-200 ring-1 ring-indigo-300/30">
                <svg
                    viewBox="0 0 20 20"
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="m4.5 10.5 3.5 3.5 7.5-8" />
                </svg>
            </span>
            <div>
                <p className="font-medium text-white">{title}</p>
                <p className="mt-0.5 text-sm text-indigo-200/80">{children}</p>
            </div>
        </li>
    );
}

export default function LoginForm() {
    const { loginWithRedirect, isLoading } = useAuth0();

    return (
        <main className="min-h-screen bg-white lg:grid lg:grid-cols-2">
            {/* Brand panel */}
            <section className="relative overflow-hidden bg-slate-950 px-6 py-10 text-left sm:px-12 lg:flex lg:min-h-screen lg:flex-col lg:justify-between lg:px-16 lg:py-14">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-indigo-600/30 blur-3xl"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl"
                />

                <div className="relative flex items-center gap-3">
                    <LogoMark />
                    <span className="text-lg font-semibold tracking-tight text-white">
                        LeaveManager
                    </span>
                </div>

                <div className="relative mt-12 max-w-lg lg:mt-0">
                    <h2 className="text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
                        Time off, without the paperwork.
                    </h2>
                    <p className="mt-4 text-indigo-100/80">
                        One place for your whole team to request leave, check balances
                        and get decisions.
                    </p>

                    <ul className="mt-10 space-y-6">
                        <Feature title="Request leave in a few clicks">
                            Pick a type, choose your dates and send it off.
                        </Feature>
                        <Feature title="See every balance at a glance">
                            Know exactly how many days you have left, by leave type.
                        </Feature>
                        <Feature title="Stay in the loop">
                            Track each request from pending to approved.
                        </Feature>
                    </ul>
                </div>

                <p className="relative mt-12 text-xs text-indigo-200/60 lg:mt-0">
                    &copy; {new Date().getFullYear()} LeaveManager
                </p>
            </section>

            {/* Login panel */}
            <section className="flex items-center px-6 py-12 sm:px-12 lg:px-20">
                <div className="w-full max-w-sm text-left">
                    <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
                        Log in
                    </h1>
                    <p className="mt-2 text-slate-500">
                        Log in to request time off and keep track of your leave.
                    </p>

                    <button
                        type="button"
                        onClick={() => loginWithRedirect()}
                        disabled={isLoading}
                        className="mt-8 w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isLoading ? "Loading…" : "Log in"}
                    </button>

                    <p className="mt-8 border-t border-slate-100 pt-6 text-xs text-slate-400">
                        You’ll be redirected to a secure sign-in page and brought back
                        here when you’re done.
                    </p>
                </div>
            </section>
        </main>
    );
}
