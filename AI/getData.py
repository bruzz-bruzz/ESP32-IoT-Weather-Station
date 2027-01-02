def getData(col):
    import os
    from datetime import datetime
    from zoneinfo import ZoneInfo

    import numpy as np
    import pandas as pd
    import requests
    from dotenv import load_dotenv
    load_dotenv()
    res = requests.get(os.getenv("BACKEND"))
    data = res.json()['data']
    #with open("data.json",'w') as f:
    #    f.write(json.dumps(data,indent=2,ensure_ascii=False)) 
    # ^ are only for if you want to save data locally
    dataframe = {
                'sin_time':[],
                'cos_time':[],
                'sin_hour':[],
                'cos_hour':[],
                'humidity':[],
                'pressure':[],
                'temperature':[],
                'light_intensity':[]
            }
    for row in data:
        dt = row['created_at']
        dt = datetime.fromisoformat(dt.replace("Z",'+00:00'))
        dt = dt.astimezone(ZoneInfo('Asia/Kuala_Lumpur'))
        dataframe['sin_time'].append(np.sin(2 * np.pi * ((dt.hour * 60) + dt.minute) / 1440))
        dataframe['cos_time'].append(np.cos(2 * np.pi * ((dt.hour * 60) + dt.minute) / 1440))
        dataframe['sin_hour'].append(np.sin(2 * np.pi * dt.hour / 24))
        dataframe['cos_hour'].append(np.cos(2 * np.pi * dt.hour / 24))
        dataframe['humidity'].append(row['humidity'])
        dataframe['pressure'].append(row['pressure'])
        dataframe['temperature'].append(row['temperature'])
        dataframe['light_intensity'].append(row['light_intensity'])
            
    dataframe = pd.DataFrame(dataframe)
    x,y = dataframe, dataframe[col]
    x = x.drop(columns=[col])
    return x,y, len(data)
def getDataLocal(col):
    import json
    from datetime import datetime
    from zoneinfo import ZoneInfo

    import numpy as np
    import pandas as pd
    data = ''
    with open("data.json",'r') as f:
        data = json.loads(f.read())
    dataframe = {
                    'sin_time':[],
                    'cos_time':[],
                    'sin_hour':[],
                    'cos_hour':[],
                    'humidity':[],
                    'pressure':[],
                    'temperature':[],
                    'light_intensity':[]
                }
    for row in data:
        dt = row['created_at']
        dt = datetime.fromisoformat(dt.replace("Z",'+00:00'))
        dt = dt.astimezone(ZoneInfo('Asia/Kuala_Lumpur'))
        dataframe['sin_time'].append(np.sin(2 * np.pi * ((dt.hour * 60) + dt.minute) / 1440))
        dataframe['cos_time'].append(np.cos(2 * np.pi * ((dt.hour * 60) + dt.minute) / 1440))
        dataframe['sin_hour'].append(np.sin(2 * np.pi * dt.hour / 24))
        dataframe['cos_hour'].append(np.cos(2 * np.pi * dt.hour / 24))
        dataframe['humidity'].append(row['humidity'])
        dataframe['pressure'].append(row['pressure'])
        dataframe['temperature'].append(row['temperature'])
        dataframe['light_intensity'].append(row['light_intensity'])
                
    dataframe = pd.DataFrame(dataframe)
    x,y = dataframe, dataframe[col]
    x = x.drop(columns=[col])
    return x,y