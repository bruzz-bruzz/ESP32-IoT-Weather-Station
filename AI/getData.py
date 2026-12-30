def getData(col):
    import os
    from datetime import datetime
    from zoneinfo import ZoneInfo
    import json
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
        'minute':[],
        'minutes_since_midnight':[],
        'hour':[],
        'target':[]
    }
    for row in data:
        dt = row['created_at']
        dt = datetime.fromisoformat(dt.replace("Z",'+00:00'))
        dt = dt.astimezone(ZoneInfo('Asia/Kuala_Lumpur'))
        dataframe['minutes_since_midnight'].append(dt.hour * 60 + dt.minute)
        dataframe['minute'].append(dt.minute)
        dataframe['hour'].append(dt.hour)
        dataframe['target'].append(row[col])
    if col == 'light_intensity':
        dataframe['target'] = np.log1p(dataframe['target'])
    dataframe = pd.DataFrame(dataframe)
    x,y = dataframe, dataframe['target']
    x = x.drop(columns=['target'])
    return x,y, len(data)