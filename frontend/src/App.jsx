import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import MainLayout from "./layouts/MainLayout";

import Dashboard from "./pages/Dashboard";
import Analisis from "./pages/Analisis";
import Historial from "./pages/Historial";
import Motocicletas from "./pages/Motocicletas";
import Reservas from "./pages/Reservas";
import Configuracion from "./pages/Configuracion";
import Mantenimientos from "./pages/Mantenimientos";

export default function App() {

    return (

        <BrowserRouter>

            <Routes>

                <Route element={<MainLayout />}>

                    <Route
                        index
                        element={<Dashboard />}
                    />

                    <Route
                        path="analisis"
                        element={<Analisis />}
                    />

                    <Route
                        path="motocicletas"
                        element={<Motocicletas />}
                    />

                    <Route
                        path="reservas"
                        element={<Reservas />}
                    />

                    <Route
                        path="historial"
                        element={<Historial />}
                    />

                    <Route path="mantenimientos" element={<Mantenimientos />} />

                    <Route
                        path="configuracion"
                        element={<Configuracion />}
                    />

                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />

                </Route>

            </Routes>

        </BrowserRouter>

    );

}
