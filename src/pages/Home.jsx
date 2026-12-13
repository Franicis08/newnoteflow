import { Link } from "react-router";
import { FiFileText, FiPlus, FiArrowRight } from "react-icons/fi";

function Home() {
  return (
    <section className="min-h-screen bg-gray-50 px-5 py-16">
      <div className="max-w-7xl mx-auto">
        <div className="bg-gradient-to-r from-purple-800 to-purple-500 rounded-3xl p-10 md:p-16 text-white">
          <p className="text-purple-200 font-medium mb-4">
            WELCOME TO NOTEFLOW
          </p>

          <h1 className="text-4xl md:text-5xl font-bold leading-tight max-w-2xl">
            Your thoughts deserve a beautiful place.
          </h1>

          <p className="text-purple-100 mt-5 max-w-xl leading-7">
            Keep your ideas organized, save important information, and manage
            all your notes in one place.
          </p>

          <div className="flex flex-wrap gap-4 mt-8">
            <Link
              to="/notes"
              className="bg-white text-purple-700 px-6 py-3 rounded-xl font-semibold flex items-center gap-2 hover:bg-purple-50 transition"
            >
              <FiFileText />
              View My Notes
            </Link>

            <Link
              to="/create-note"
              className="border border-white/50 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 hover:bg-white/10 transition"
            >
              <FiPlus />
              Create Note
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-10">
          <div className="bg-white p-7 rounded-2xl shadow-sm border border-gray-100">
            <FiFileText className="text-3xl text-purple-600 mb-4" />
            <h3 className="font-bold text-lg text-gray-800">Organize Notes</h3>
            <p className="text-gray-500 text-sm mt-2">
              Keep all your thoughts and important information together.
            </p>
          </div>

          <div className="bg-white p-7 rounded-2xl shadow-sm border border-gray-100">
            <FiPlus className="text-3xl text-purple-600 mb-4" />
            <h3 className="font-bold text-lg text-gray-800">Create Notes</h3>
            <p className="text-gray-500 text-sm mt-2">
              Quickly write down ideas whenever inspiration comes.
            </p>
          </div>

          <div className="bg-white p-7 rounded-2xl shadow-sm border border-gray-100">
            <FiArrowRight className="text-3xl text-purple-600 mb-4" />
            <h3 className="font-bold text-lg text-gray-800">Access Anytime</h3>
            <p className="text-gray-500 text-sm mt-2">
              Find and update your saved notes whenever you need them.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Home;
