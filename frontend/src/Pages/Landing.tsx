// import { useNavigate } from "react-router-dom";
// import { motion } from "framer-motion";

// export default function LandingPage() {
//   const navigate = useNavigate();

//   return (
//     <div className="relative h-screen w-screen overflow-hidden bg-gradient-to-br from-blue-500 to-purple-600">
//       {/* Animated background blobs */}
//       <motion.div
//         className="absolute -top-20 -left-20 w-96 h-96 bg-purple-400 rounded-full opacity-30 blur-3xl animate-blob"
//         animate={{ x: [0, 50, 0], y: [0, 50, 0] }}
//         transition={{ duration: 10, repeat: Infinity, repeatType: "mirror" }}
//       />
//       <motion.div
//         className="absolute -bottom-32 right-0 w-96 h-96 bg-pink-400 rounded-full opacity-30 blur-3xl animate-blob animation-delay-2000"
//         animate={{ x: [0, -50, 0], y: [0, -50, 0] }}
//         transition={{ duration: 12, repeat: Infinity, repeatType: "mirror" }}
//       />

//       {/* Overlay for contrast */}
//       <div className="absolute inset-0 bg-black bg-opacity-30"></div>

//       {/* Main content */}
//       <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-6">
//         <h1 className="text-5xl md:text-6xl font-extrabold text-white drop-shadow-lg mb-6">
//           Welcome to MiniWord
//         </h1>
//         <p className="text-lg md:text-xl text-gray-100 mb-10 drop-shadow-md">
//           Create, edit, and export documents online — anywhere, anytime.
//         </p>

//         {/* Buttons */}
//         <div className="flex flex-col md:flex-row gap-6">
//           <button
//             onClick={() => navigate("/register")}
//             className="px-10 py-3 bg-white text-blue-600 font-semibold rounded-xl shadow-lg hover:bg-gray-100 transition transform hover:-translate-y-1 hover:scale-105"
//           >
//             Register
//           </button>
//           <button
//             onClick={() => navigate("/login")}
//             className="px-10 py-3 border border-white text-white font-semibold rounded-xl shadow-lg hover:bg-white hover:text-blue-600 transition transform hover:-translate-y-1 hover:scale-105"
//           >
//             Login
//           </button>
//         </div>

//         <p className="mt-8 text-sm text-gray-200">
//           Already have an account? Click Login to access your documents.
//         </p>
//       </div>

//       {/* Tailwind animation keyframes */}
//       <style>
//         {`
//           @keyframes blob {
//             0%, 100% { transform: translate(0px, 0px) scale(1); }
//             33% { transform: translate(30px, -50px) scale(1.1); }
//             66% { transform: translate(-20px, 20px) scale(0.9); }
//           }
//           .animate-blob { animation: blob 12s infinite; }
//           .animation-delay-2000 { animation-delay: 2s; }
//         `}
//       </style>
//     </div>
//   );
// }




import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

export default function ModernCollegeLandingPage() {
  const navigate = useNavigate();

  return (
    <div className="relative h-screen w-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        {/* <img
        src="https://images.unsplash.com/photo-1581093588401-5b36fef23d6a?auto=format&fit=crop&w=1470&q=80" // laptop icon
        alt="student on laptop"
        className="w-48 h-48 mb-8 opacity-80"
        /> */}
      </div>

      {/* Overlay for readability */}
      <div className="absolute inset-0 bg-white/60"></div>

      {/* Hero content */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2 }}
        className="relative z-10 flex flex-col items-center text-center px-6 max-w-3xl mx-auto"
      >
        {/* Gradient heading */}
        <h1 className="text-5xl md:text-6xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 via-purple-600 to-pink-500 mb-6">
          MiniWord
        </h1>
        <p className="text-lg md:text-xl text-gray-700 mb-10">
          The professional tool for creating, editing, and exporting your college projects with ease.
        </p>

        {/* Illustration */}
        <img
          src="https://cdn-icons-png.flaticon.com/512/1995/1995574.png"
          alt="laptop with books"
          className="w-48 h-48 mb-8 opacity-80"
        />  

        {/* Buttons */}
        <div className="flex flex-col md:flex-row gap-6">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/register")}
            className="px-10 py-3 bg-blue-700 text-white font-semibold rounded-xl shadow-lg hover:bg-blue-800 transition"
          >
            Register
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/login")}
            className="px-10 py-3 border border-blue-700 text-blue-700 font-semibold rounded-xl shadow-lg hover:bg-blue-700 hover:text-white transition"
          >
            Login
          </motion.button>
        </div>

        <p className="mt-8 text-sm text-gray-500">
          Already registered? Click Login to continue working on your projects.
        </p>
      </motion.div>
    </div>
  );
}


