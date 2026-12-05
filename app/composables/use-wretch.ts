// import wretch from "wretch";

// export default function (target: "base") {
//   let url: string = "";
//   let token: string = "";

//   if (target === "base") {
//     url =
//       "https://familyidee-bchae7bfbed4b8fa.southafricanorth-01.azurewebsites.net";
//     token =
//       "FamilyIDEE_Prod5pwDJpBHSXq1H8zcGPL38a8565F9qp9Wrlq2dlSiI0vb1oFvPcbnJUQlpw5AWS5Q";
//   }

//   return wretch(url)
//     .content("application/json")
//     .accept("application/json, text/plain, */*")
//     .options({ credentials: "include" })
//     .auth(`Bearer ${token}`)
//     .catcherFallback((error) => {
//       throw error;
//     });
// }

// import wretch from "wretch";

// // export default function (target: "base" | "local" = "local") {
//    let url: string = "";

// //   if (target === "local") {
// //     // Matches your local Visual Studio localhost port
// //     url = "https://localhost:44329";
// //   } else if (target === "base") {
// //     url = "https://familyidee-bchae7bfbed4b8fa.southafricanorth-01.azurewebsites.net";
// //   }
// export default function useWretch(_target: "base" | "local" = "base") {
//   const { public: { apiBase } } = useRuntimeConfig();

//   return wretch(apiBase)
//     .content("application/json")
//     .accept("application/json")
//     .options({ credentials: "include" }) // sends and receives the ASP.NET Identity cookie
//     .catcherFallback((error) => {
//       throw error;
//     });


//   return wretch(url)
//     .content("application/json")
//     .accept("application/json, text/plain, */*")
//     .options({ credentials: "include" }) // Crucial: Enables sending and receiving cookies for ASP.NET Identity
//     .catcherFallback((error) => {
//       throw error;
//     });


// function useRuntimeConfig(): { public: { apiBase: any; }; } {
//   throw new Error("Function not implemented.");
// }
//}


// import wretch from "wretch";
// import { useRuntimeConfig } from "#app"

// export default function useWretch(target: "base" | "local" = "base") {
//   const config = useRuntimeConfig();

//   const url =
//     target === "local"
//       ? "https://localhost:44329"
//       : (config.public.apiBase as string) || "https://localhost:44329";

//   return wretch(url)
//     .content("application/json")
//     .accept("application/json, text/plain, */*")
//     .options({ credentials: "include" })
//     .catcherFallback((error) => {
//       throw error;
//     });
// }


import wretch from "wretch";
const API_BASE = "https://localhost:44329";
// const API_BASE =
//   (import.meta.env.VITE_API_BASE as string | undefined) ?? "https://localhost:44329";

export default function useWretch(_target: "base" | "local" = "base") {
  return wretch(API_BASE)
    .content("application/json")
    .accept("application/json, text/plain, */*")
    .options({ credentials: "include" })
    .catcherFallback((error) => {
      throw error;
    });
}