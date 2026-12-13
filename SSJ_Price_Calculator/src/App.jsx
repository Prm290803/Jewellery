import Calculator from "./components/Calculator";
import AuthGate from "./components/Login";

function App() {
  return (
    <AuthGate>
      {({ me, signOut }) => (
        <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-white to-gray-100 py-10">
          <Calculator me={me} signOut={signOut} />
        </div>
      )}
    </AuthGate>
  );
}

export default App;
