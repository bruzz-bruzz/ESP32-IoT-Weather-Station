import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Github from './Github.tsx';
import Chart from './Chart.tsx';
import TypedBarChart from './BarChart.tsx';
import './App.css';

type intervalChartDataType = {
  dates: string[];
  severity: Record<string, number[]>;
};
type logDataType = {
  created_at: string;
  expiry_date: string;
  humidity: number;
  pressure: number;
  temperature: number;
  light_intensity: number;
  voc_index: number;
  id: number;
};
type showDataType = 'Graph' | 'Table' | 'Predict' | 'Status';
type chartGraphDataTypes =
  'Humidity' | 'Pressure' | 'Temperature' | 'Light Intensity' | 'VOC Index';
type metricsDictType = {
  R2: string;
  MAE: string;
  MSE: string;
  MAPE: string;
};
type modelNames = 'temperature' | 'pressure' | 'humidity' | 'light_intensity';
type modelDataType = {
  length: number;
  version: number;
  humidity: metricsDictType;
  pressure: metricsDictType;
  temperature: metricsDictType;
  light_intensity: metricsDictType;
};
type heartbeatDataType = {
  avg: number;
  max: number;
  min: number;
  std: number;
  count: number;
  median: number;
};
export default function App() {
  const displayMap = {
    Humidity: 'Humidity (%RH)',
    Temperature: 'Temperature (°C)',
    'VOC Index': 'VOC Index (1-500)',
    Pressure: 'Pressure (hPa)',
    'Light Intensity': 'Light Intensity (Lux)',
  };
  const heartbeatMetricDict = {
    avg: 'Average',
    max: 'Maximum',
    min: 'Minimum',
    std: 'Standard Deviation',
    count: 'Count',
    median: 'Median',
  };
  const map: Record<string, string> = {
    humidity: 'Humidity',
    pressure: 'Pressure',
    temperature: 'Temperature',
    light_intensity: 'Light Intensity',
  };
  const [logData, setLogData] = useState<logDataType[]>([]);
  const [loading, setLoading] = useState(false);
  const [dataType, setDataType] = useState<showDataType>('Graph');
  const [graphType, setGraphType] = useState<chartGraphDataTypes>('Humidity');
  const [currPage, setCurrPage] = useState(0);
  const [predictDay, setPredictDay] = useState<number>(new Date().getTime());
  const [predictEnvFeatures, setPredictEnvFeatures] = useState<Record<string, number>>({
    humidity: 70,
    pressure: 1045,
    temperature: 35,
    light_intensity: 10000,
  });
  const [predictionType, setPredictionType] = useState<
    'Temperature' | 'Pressure' | 'Humidity' | 'Light Intensity'
  >('Temperature');
  const [predictionResponse, setPredictionResponse] = useState<null | number>(null);
  const [isPredicting, setIsPredicting] = useState(false);
  const [pages, setPages] = useState(0);
  const [modelData, setModelData] = useState<null | modelDataType>(null);
  const [heartbeatData, setHeartbeatData] = useState<null | heartbeatDataType>(null);
  const [intervalChartData, setIntervalChartData] = useState<null | intervalChartDataType>(null);
  async function getIntervalChartData() {
    try {
      const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/getIntervals`);
      console.log(res.data.data);
      setIntervalChartData(res.data.data);
    } catch (e) {}
  }
  function exportCSV(data: logDataType[]) {
    const keys = [
      'created_at',
      'expiry_date',
      'humidity',
      'pressure',
      'temperature',
      'light_intensity',
      'voc_index',
      'id',
    ];
    let content = keys.join(',');
    for (const row of data) {
      let newRow = [];
      for (const key of keys) {
        newRow.push(row[key as keyof logDataType]);
      }
      content += '\n' + newRow.join(',');
    }
    const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
    const download = document.createElement('a');
    download.href = url;
    download.download = 'iot-weather-station-log-data.csv';
    document.body.appendChild(download);
    download.click();
    document.body.removeChild(download);
    window.URL.revokeObjectURL(url);
    return content;
  }
  function exportJSON(data: logDataType[]) {
    const content = JSON.stringify(data, null, 2);
    const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
    const download = document.createElement('a');
    download.href = url;
    download.download = 'iot-weather-station-log-data.json';
    document.body.appendChild(download);
    download.click();
    document.body.removeChild(download);
    window.URL.revokeObjectURL(url);
    return content;
  }
  async function getHeartbeatData() {
    try {
      const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/getHeartbeat`);
      setHeartbeatData(res.data.data);
    } catch (e) {}
  }
  async function getModelData() {
    try {
      const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/getMLDetails`);
      setModelData(res.data.data);
    } catch (e) {}
  }
  function getModelDataByKey(data: modelDataType, key: modelNames): metricsDictType {
    return data[key];
  }
  async function loadData() {
    setLoading(true);
    try {
      const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/getData`);
      setLogData(res.data.data);
      setCurrPage(0);
      setPages(Math.floor(res.data.data.length / 10));
    } catch (e) {
      setCurrPage(0);
      setPages(0);
    }
    setLoading(false);
  }
  async function getPredictions() {
    const date = new Date(predictDay.valueOf());
    const hour = date.getHours();
    const minute = date.getMinutes();
    const sin_time = Math.sin((2 * Math.PI * (hour * 60 + minute)) / 1440);
    const cos_time = Math.cos((2 * Math.PI * (hour * 60 + minute)) / 1440);
    const sin_hour = Math.sin((2 * Math.PI * hour) / 24);
    const cos_hour = Math.cos((2 * Math.PI * hour) / 24);
    let array = [sin_time, cos_time, sin_hour, cos_hour, predictEnvFeatures.humidity];
    for (const key of ['humidity', 'pressure', 'temperature', 'light_intensity']) {
      if (map[key] !== predictionType) {
        array.push(predictEnvFeatures[key]);
      }
    }
    getPredictionsWithFeatures(array);
  }
  async function getPredictionsWithFeatures(features: number[]) {
    setPredictionResponse(null);
    setIsPredicting(true);
    try {
      const res = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/predict`, {
        features: features,
        type: predictionType.toLowerCase(),
      });
      setPredictionResponse(res.data.data);
    } catch (e) {}
    setIsPredicting(false);
  }
  function constructGraphData() {
    const labels: string[] = [];
    const humidity: number[] = [];
    const temperature: number[] = [];
    const voc_index: number[] = [];
    const pressure: number[] = [];
    const light_intensity: number[] = [];
    for (let i = 0; i < logData.length; i++) {
      labels.push(new Date(Date.parse(logData[i].created_at)).toLocaleString());
      if (graphType === 'Humidity') {
        humidity.push(logData[i].humidity);
      }
      if (graphType === 'Temperature') {
        temperature.push(logData[i].temperature);
      }
      if (graphType === 'VOC Index') {
        voc_index.push(logData[i].voc_index);
      }
      if (graphType === 'Pressure') {
        pressure.push(logData[i].pressure);
      }
      if (graphType === 'Light Intensity') {
        light_intensity.push(logData[i].light_intensity);
      }
    }
    const returnData = {
      labels: labels,
      datasets: [
        {
          label: 'Humidity (%RH)',
          data: humidity,
          borderColor: 'rgb(75, 192, 192)',
          backgroundColor: 'rgba(75, 192, 192, 0.5)',
          tension: 0.2,
        },
        {
          label: 'Pressure (hPa)',
          data: pressure,
          borderColor: 'rgb(115, 255, 0)',
          backgroundColor: 'rgba(75, 192, 192, 0.5)',
          tension: 0.2,
        },
        {
          label: 'Temperature (°C)',
          data: temperature,
          borderColor: 'rgb(236, 29, 14)',
          backgroundColor: 'rgba(75, 192, 192, 0.5)',
          tension: 0.2,
        },
        {
          label: 'VOC Index (1-500)',
          data: voc_index,
          borderColor: 'rgb(201, 24, 255)',
          backgroundColor: 'rgba(75, 192, 192, 0.5)',
          tension: 0.2,
        },
        {
          label: 'Light intensity (Lux)',
          data: light_intensity,
          borderColor: 'rgb(203, 236, 14)',
          backgroundColor: 'rgba(75, 192, 192, 0.5)',
          tension: 0.2,
        },
      ],
    };
    return returnData;
  }
  function constructIntervalGraphData(data: intervalChartDataType) {
    let colorMap: Record<string, string> = {
      Low: 'rgba(0, 255, 157, 0.5)',
      Medium: 'rgba(255, 115, 0, 0.5)',
      High: 'rgba(255, 0, 0, 0.5)',
    };
    let dataset = [];
    for (const key of Object.keys(data.severity)) {
      dataset.push({
        label: key,
        data: data.severity[key],
        borderColor: colorMap[key],
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        tension: 0.2,
      });
    }
    const returnData = {
      labels: data.dates,
      datasets: dataset,
    };
    return returnData;
  }
  function getAverageForChart() {
    let sum = 0;
    for (let i = 0; i < logData.length; i++) {
      if (graphType === 'Humidity') {
        sum += logData[i].humidity;
      }
      if (graphType === 'Temperature') {
        sum += logData[i].temperature;
      }
      if (graphType === 'VOC Index') {
        sum += logData[i].voc_index;
      }
      if (graphType === 'Pressure') {
        sum += logData[i].pressure;
      }
      if (graphType === 'Light Intensity') {
        sum += logData[i].light_intensity;
      }
    }
    return isNaN(sum / logData.length) ? 0 : (sum / logData.length).toFixed(3);
  }
  useEffect(() => {
    getIntervalChartData();
    getHeartbeatData();
    getModelData();
    loadData();
  }, []);
  return (
    <main className="min-h-screen bg-gradient-to-br from-[#edf4f1] via-[#f8faf6] to-[#e7f0ed] px-3 py-9 font-sans text-[#173042] sm:px-5 sm:py-16">
      <section className="mx-auto mb-7 flex w-full max-w-[1180px] flex-col items-start justify-between gap-5 sm:mb-9 sm:flex-row sm:items-end sm:gap-6">
        <div>
          <p className="mb-2.5 text-[0.7rem] font-bold tracking-[0.14em] text-[#19706a]">
            ENVIRONMENTAL MONITORING
          </p>
          <h1 className="font-serif text-[clamp(2.2rem,5vw,4.4rem)] font-semibold leading-none text-[#173042]">
            IoT Weather Station
          </h1>
          <p className="mt-3.5 text-[0.95rem] text-[#60746f]">Live conditions.</p>
          <Link target="_blank" to="/about">
            <p className="underline mt-3.5 text-[0.95rem] text-[#60746f]">About this project</p>
            <Link to="/models" className="underline text-[0.95rem] text-[#60746f]">
              View 3D Models
            </Link>
          </Link>
        </div>
        {loading === false && logData.length > 0 && (
          <div className="flex items-center gap-3">
            <button
              onClick={() => exportCSV(logData)}
              className="rounded-md bg-[#e9f4ef] px-3 py-1.5 text-[0.78rem] font-bold text-[#19706a] hover:bg-[#d9ede3] transition-colors"
            >
              Download CSV
            </button>
            <button
              onClick={() => exportJSON(logData)}
              className="rounded-md bg-[#e9f4ef] px-3 py-1.5 text-[0.78rem] font-bold text-[#19706a] hover:bg-[#d9ede3] transition-colors"
            >
              Download JSON
            </button>
          </div>
        )}
        <div className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-full border border-[#c7ddd5] bg-[#f7fcf8] px-3.5 py-2.5 text-[0.78rem] font-bold text-[#365c58]">
          <span className="size-2 rounded-full bg-[#2da277] shadow-[0_0_0_4px_#d9f0e4]" />
          <span>Updates every 30 minutes</span>
        </div>
      </section>
      <section
        className="mx-auto w-full max-w-[1180px] overflow-hidden rounded-xl border border-[#d7e2dd] bg-white/80 shadow-[0_18px_45px_rgba(43,79,72,0.1)]"
        aria-labelledby="readings-title"
      >
        <div className="flex flex-col items-start justify-between gap-3 border-b border-[#e4ece8] px-5 py-5 sm:flex-row sm:items-center sm:px-7 sm:pb-5 sm:pt-6">
          <div>
            <p className="mb-2.5 text-[0.7rem] font-bold tracking-[0.14em] text-[#19706a]">
              RECENT READINGS
            </p>
            <h2
              id="readings-title"
              className="font-serif text-[1.65rem] font-semibold text-[#173042]"
            >
              Sensor log
            </h2>
          </div>
          <span className="rounded-md bg-[#e9f4ef] px-2.5 py-1.5 text-[0.78rem] font-bold text-[#19706a]">
            {logData.length} records
          </span>
          <div className="grid grid-cols-4">
            <button
              className="m-2 text-center bg-[#f4f8f5] p-2 hover:cursor-pointer"
              onClick={() => setDataType('Table')}
            >
              Table
            </button>
            <button
              className="m-2 text-center bg-[#f4f8f5] p-2 hover:cursor-pointer"
              onClick={() => setDataType('Graph')}
            >
              Graph
            </button>
            <button
              className="m-2 text-center bg-[#f4f8f5] p-2 hover:cursor-pointer"
              onClick={() => setDataType('Predict')}
            >
              Predict
            </button>
            <button
              className="m-2 text-center bg-[#f4f8f5] p-2 hover:cursor-pointer"
              onClick={() => setDataType('Status')}
            >
              Status
            </button>
          </div>
        </div>
        {loading === true && (
          <div className="px-6 py-16 text-center text-[#728681]">Loading sensor readings...</div>
        )}
        {logData.length === 0 && (
          <div className="px-6 py-16 text-center text-[#728681]">
            No sensor readings are available yet.
          </div>
        )}
        {loading === false && logData.length > 0 && dataType === 'Table' && (
          <div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] border-collapse text-right">
                <thead className="bg-[#f4f8f5] text-[0.68rem] uppercase tracking-[0.08em] text-[#668078]">
                  <tr>
                    <th scope="col" className="px-6 py-4 text-left font-bold">
                      Date
                    </th>
                    <th scope="col" className="px-6 py-4 font-bold">
                      Humidity <span className="font-normal normal-case text-[#96aaa3]">(RH%)</span>
                    </th>
                    <th scope="col" className="px-6 py-4 font-bold">
                      Pressure <span className="font-normal normal-case text-[#96aaa3]">(hPa)</span>
                    </th>
                    <th scope="col" className="px-6 py-4 font-bold">
                      Temperature{' '}
                      <span className="font-normal normal-case text-[#96aaa3]">(°C)</span>
                    </th>
                    <th scope="col" className="px-6 py-4 font-bold">
                      Light intensity{' '}
                      <span className="font-normal normal-case text-[#96aaa3]">(lux)</span>
                    </th>
                    <th scope="col" className="px-6 py-4 font-bold">
                      VOC index
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {logData
                    .slice(currPage * 10, (currPage + 1) * 10)
                    .map((item: logDataType, idx: number) => (
                      <tr
                        key={idx}
                        className="border-b border-[#e7efeb] transition-colors even:bg-[#fbfdfb] hover:bg-[#eef8f3] last:border-b-0"
                      >
                        <td className="px-6 py-4 text-left text-[0.82rem] tabular-nums text-[#60746f]">
                          {new Date(Date.parse(item.created_at)).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-[0.9rem] tabular-nums text-[#29484a]">
                          {item.humidity}
                        </td>
                        <td className="px-6 py-4 text-[0.9rem] tabular-nums text-[#29484a]">
                          {item.pressure}
                        </td>
                        <td className="px-6 py-4 text-[0.9rem] font-bold tabular-nums text-[#c35d42]">
                          {item.temperature}
                        </td>
                        <td className="px-6 py-4 text-[0.9rem] tabular-nums text-[#29484a]">
                          {item.light_intensity}
                        </td>
                        <td className="px-6 py-4 text-[0.9rem] tabular-nums text-[#29484a]">
                          {item.voc_index}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-center items-center">
              <button
                className="m-2 text-center bg-[#f4f8f5] p-2 hover:cursor-pointer"
                title="Go back by one page"
                onClick={() => {
                  setCurrPage((page) => {
                    if (page === 0) {
                      return page;
                    }
                    return page - 1;
                  });
                }}
              >
                Back
              </button>
              <p className="m-2 text-center p-2">
                {currPage + 1} of {pages + 1}
              </p>
              <button
                className="m-2 text-center bg-[#f4f8f5] p-2 hover:cursor-pointer"
                title="Go to the next page"
                onClick={() => {
                  setCurrPage((page) => {
                    if (page === pages) {
                      return page;
                    }
                    return page + 1;
                  });
                }}
              >
                Next
              </button>
            </div>
          </div>
        )}
        {loading === false && logData.length > 0 && dataType === 'Graph' && (
          <div>
            <div className="overflow-x-auto">
              <div className="flex justify-center items-center flex-col">
                <select
                  className="border rounded-lg p-2 bg-[#f4f8f5] text-center"
                  value={graphType}
                  onChange={(e) => setGraphType(e.target.value as chartGraphDataTypes)}
                >
                  <option value={'Humidity'}>Humidity</option>
                  <option value={'Temperature'}>Temperature</option>
                  <option value={'VOC Index'}>VOC Index</option>
                  <option value={'Pressure'}>Pressure</option>
                  <option value={'Light Intensity'}>Light Intensity</option>
                </select>
                <div className="w-full max-w-[800px]">
                  <Chart title={displayMap[graphType]} data={constructGraphData()} />
                </div>
                <div className="m-4 p-4 border rounded-lg bg-[#f4f8f5] flex justify-center items-center flex-col">
                  <h3>Average {displayMap[graphType]}</h3>
                  <p>{getAverageForChart()}</p>
                </div>
              </div>
            </div>
          </div>
        )}
        {loading === false && dataType === 'Predict' && modelData !== null && (
          <div className="flex justify-center items-center p-6">
            <div className="flex flex-col md:flex-row gap-6 p-8 bg-white border border-gray-200 rounded-xl shadow-lg w-full max-w-4xl">
              <div className="w-full md:w-1/2">
                <h1 className="text-3xl font-bold text-gray-800 text-center mb-4">
                  Predict Weather
                </h1>
                <p className="italic text-gray-400 text-sm mb-6">
                  Keep in mind that the AI responses may be delayed as a result of Render's
                  limitations.
                </p>

                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="font-semibold text-gray-600">Select Date & Time:</label>
                    <input
                      type="datetime-local"
                      defaultValue={new Date(
                        predictDay.valueOf() - new Date().getTimezoneOffset() * 60000,
                      )
                        .toISOString()
                        .slice(0, 16)}
                      className="border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-400 outline-none"
                      onChange={(e) => {
                        setPredictDay(new Date(e.target.value).getTime());
                      }}
                    />
                    {['humidity', 'pressure', 'temperature', 'light_intensity'].map((val, idx) => (
                      <div key={idx}>
                        {map[val] !== predictionType && (
                          <div>
                            <label className="font-semibold text-gray-600">
                              {val.replace('_', ' ').toUpperCase()} Value:
                            </label>
                            <input
                              type="number"
                              value={predictEnvFeatures[val]}
                              className="border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-400 outline-none"
                              onChange={(e) => {
                                setPredictEnvFeatures((prev) => ({
                                  ...prev,
                                  [val]: Number(e.target.value),
                                }));
                              }}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                    <label className="font-semibold text-gray-600"></label>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="font-semibold text-gray-600">Prediction Type:</label>
                    <select
                      className="border border-gray-300 rounded-lg p-2 bg-[#f4f8f5] text-center focus:ring-2 focus:ring-blue-400 outline-none"
                      value={predictionType.toLowerCase()}
                      onChange={(e) => {
                        setPredictionType(
                          map[e.target.value] as
                            'Temperature' | 'Pressure' | 'Humidity' | 'Light Intensity',
                        );
                        setPredictionResponse(null);
                      }}
                    >
                      <option value="temperature">Temperature</option>
                      <option value="pressure">Pressure</option>
                      <option value="humidity">Humidity</option>
                      <option value="light_intensity">Light Intensity</option>
                    </select>
                  </div>
                  <button
                    className="bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-700 transition duration-200 shadow-md"
                    onClick={() => getPredictions()}
                  >
                    Run Prediction
                  </button>

                  <div className="text-center mt-2">
                    {predictionResponse === null && isPredicting === false && (
                      <p className="text-gray-500 italic">No predictions available yet.</p>
                    )}
                    {predictionResponse !== null &&
                      isPredicting === false &&
                      typeof predictionResponse === 'number' && (
                        <p className="text-2xl font-bold text-blue-600">
                          Result: {String(predictionResponse.toFixed(3))}
                          {predictionType === 'Temperature'
                            ? '°C'
                            : predictionType === 'Pressure'
                              ? 'hPa'
                              : predictionType === 'Humidity'
                                ? '%RH'
                                : 'Lux'}
                        </p>
                      )}
                    {isPredicting === true && (
                      <p className="text-blue-500 animate-pulse">Predicting...</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="w-full md:w-1/2 flex flex-col gap-4 p-6 bg-[#f8faf6] border border-[#d7e2dd] rounded-xl">
                <h3 className="text-lg font-bold text-[#173042] border-b border-[#d7e2dd] pb-2">
                  Model Performance Metrics
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white p-3 rounded-lg border border-[#e4ece8] shadow-sm">
                    <p className="text-[0.65rem] font-bold tracking-wider text-[#668078] uppercase">
                      Model Version
                    </p>
                    <p className="text-sm font-semibold text-[#19706a]">
                      {String(modelData['version'])}
                    </p>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-[#e4ece8] shadow-sm">
                    <p className="text-[0.65rem] font-bold tracking-wider text-[#668078] uppercase">
                      Training Data
                    </p>
                    <p className="text-sm font-semibold text-[#19706a]">
                      {String(modelData['length'])} rows
                    </p>
                  </div>
                </div>

                <div className="space-y-3 overflow-y-auto max-h-[350px]">
                  {['temperature', 'pressure', 'humidity', 'light_intensity'].map((val, idx) => (
                    <div key={idx} className="bg-white p-4 rounded-lg border border-[#e4ece8]">
                      <h4 className="text-sm font-bold text-[#173042] capitalize mb-2">
                        {val.replace('_', ' ')}
                      </h4>
                      <div className="grid grid-cols-2 gap-2 text-[0.75rem]">
                        <p>
                          <span className="text-[#668078]">R²:</span>{' '}
                          <span className="font-mono font-medium">
                            {Number(getModelDataByKey(modelData, val as modelNames)['R2']).toFixed(
                              3,
                            )}
                          </span>
                        </p>
                        <p>
                          <span className="text-[#668078]">MAE:</span>{' '}
                          <span className="font-mono font-medium">
                            {Number(getModelDataByKey(modelData, val as modelNames)['MAE']).toFixed(
                              3,
                            )}
                          </span>
                        </p>
                        <p>
                          <span className="text-[#668078]">MSE:</span>{' '}
                          <span className="font-mono font-medium">
                            {Number(getModelDataByKey(modelData, val as modelNames)['MSE']).toFixed(
                              3,
                            )}
                          </span>
                        </p>
                        <p>
                          <span className="text-[#668078]">MAPE:</span>{' '}
                          <span className="font-mono font-medium">
                            {Number(
                              getModelDataByKey(modelData, val as modelNames)['MAPE'],
                            ).toFixed(3)}
                          </span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        {loading === false &&
          heartbeatData !== null &&
          dataType === 'Status' &&
          intervalChartData !== null && (
            <div className="p-8">
              <div className="mb-6">
                <h3 className="font-serif text-[1.4rem] font-semibold text-[#173042]">
                  System Heartbeat
                </h3>
                <p className="text-[#60746f]">
                  Real-time analysis of logging intervals (in seconds).
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {['avg', 'max', 'min', 'std', 'median', 'count'].map((val, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-[#e4ece8] bg-white p-5 shadow-sm"
                  >
                    <p className="text-[0.65rem] font-bold uppercase tracking-wider text-[#668078]">
                      {heartbeatMetricDict[val as keyof heartbeatDataType]}
                    </p>
                    <p className="mt-1 text-xl font-bold text-[#19706a]">
                      {typeof heartbeatData[val as keyof heartbeatDataType] === 'number'
                        ? Number(heartbeatData[val as keyof heartbeatDataType]).toFixed(3)
                        : heartbeatData[val as keyof heartbeatDataType]}
                      {val !== 'count' && (
                        <span className="ml-1 text-sm font-normal text-[#60746f]">s</span>
                      )}
                    </p>
                  </div>
                ))}
              </div>
              <div>
                <Chart
                  title="Severity Distribution"
                  data={constructIntervalGraphData(intervalChartData)}
                />
                <TypedBarChart data={constructIntervalGraphData(intervalChartData)} />
              </div>
            </div>
          )}
      </section>
      <Github
        repoURL="https://github.com/bruzz-bruzz/esp32-iot-weather-station-"
        profileURL="https://github.com/bruzz-bruzz"
      />
    </main>
  );
}
