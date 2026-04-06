import logo from './logo.svg';
import './App.css';
import { BrowserRouter, Routes, Route} from "react-router-dom"
import MapVehicleView from './Components/MapView/MapVehicleView';
import MapPlayer from './Components/MapPlayer/MapPlayer';
import MapTracking from './Components/MapPlayer/MapTracking';

function App() {
  return (
    <>
    <BrowserRouter>
    <Routes>
      <Route path='/' element={<MapVehicleView/>}/>
      {/* <Route path='/MapPlayer' element={<MapPlayer/>}/> */}
      <Route path='/MapPlayer' element={<MapTracking/>}/>
    </Routes>

    </ BrowserRouter>
    </>
  );
}

export default App;
