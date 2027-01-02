<<<<<<< HEAD
from xgboost import XGBRegressor
import numpy as np
import os
from PIL import Image
=======
>>>>>>> d0cbe44e3d1169df451da4cd756b06bb56a6aebf
import json
import os

import matplotlib.pyplot as plt
from catboost import CatBoostRegressor
from getData import getDataLocal
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import KFold, cross_val_score, train_test_split
from xgboost import XGBRegressor


def saveData(data):
    with open("compareResults.json",'w') as f:
        f.write(json.dumps(data,indent=2))
    print("DATA SAVED TO compareResults.json")
models = {
    'temperature':{
        'RF':RandomForestRegressor(
            n_jobs=-1,
            random_state=42
        ),
        'DUM':DummyRegressor(),
        'CAT':CatBoostRegressor(
            random_state=42,
                        verbose=False,
                        thread_count=-1
        ),
        'XGB':XGBRegressor(
            random_state=42,
            n_jobs=-1
        )
    },
    'humidity':{
        'RF':RandomForestRegressor(
            n_jobs=-1,
            random_state=42
        ),
        'DUM':DummyRegressor(),
        'CAT':CatBoostRegressor(
            random_state=42,
                        verbose=False,
                        thread_count=-1
        ),
        'XGB':XGBRegressor(
            random_state=42,
            n_jobs=-1
        )
    },
    'pressure':{
        'RF':RandomForestRegressor(
            n_jobs=-1,
            random_state=42
        ),
        'DUM':DummyRegressor(),
        'CAT':CatBoostRegressor(
            random_state=42,
            verbose=False,
                        thread_count=-1
        ),
        'XGB':XGBRegressor(
            random_state=42,
            n_jobs=-1
        )
    },
    'light_intensity':{
        'RF':RandomForestRegressor(
            n_jobs=-1,
            random_state=42
        ),
        'DUM':DummyRegressor(),
        'CAT':CatBoostRegressor(
            random_state=42,
            verbose=False,
            thread_count=-1
        ),
        'XGB':XGBRegressor(
            random_state=42,
            n_jobs=-1
        )
    }
}
data = {
    key:{col:{metric:0 for metric in ['neg_root_mean_squared_error','r2','neg_mean_absolute_error',"neg_mean_absolute_percentage_error"]} for col in ['RF','DUM','CAT','XGB']} for key,_ in models.items()
}
for col in ['humidity','temperature','pressure','light_intensity']:
    x,y = getDataLocal(col)
    x_train,x_test,y_train,y_test = train_test_split(x,y,test_size=0.2,random_state=42,shuffle=False)
    kf = KFold(n_splits=5,shuffle=True,random_state=42)
    scoreArr = ['neg_root_mean_squared_error','r2','neg_mean_absolute_error',"neg_mean_absolute_percentage_error"]
    for model in models[col]:
        m = models[col][model]
        m.fit(x_train,y_train)
        for score in scoreArr:
            scores = cross_val_score(m,x_test,y_test,cv=kf,scoring=score)
            print(f'{col}/{model} {score}: {scores.mean():.2f} (+/- {scores.std():.2f})')
            data[col][model][score] = f'{scores.mean():.2f} (+/- {scores.std():.2f})'
saveData(data) 
for col in ['humidity','temperature','pressure','light_intensity']:
    os.makedirs(f'charts/{col}',exist_ok=True)
    scoreArr = ['neg_root_mean_squared_error','r2','neg_mean_absolute_error',"neg_mean_absolute_percentage_error"]
    yVals = {metric:[] for metric in scoreArr}
    for model in data[col]:
        for score in scoreArr:
            yVals[score].append(float(data[col][model][score].split(" ")[0]))
    imgArr = []
    #create individual charts
    for score in scoreArr:
  
        plt.style.use('seaborn-v0_8-whitegrid')
        fig, ax = plt.subplots(figsize=(10, 6))

        colors = ['#5e81ac', '#88c0d0', '#b48ead', '#d08770']
        
        bars = ax.bar(
                data[col].keys(),
                yVals[score],
                color=colors[:len(data[col])],
                edgecolor="white",
                linewidth=1,
                width=0.5,
                zorder=3,
                alpha=0.85
            )
        
        ax.set_title(
                f"{col.replace('_', ' ').title()} Performance: {score.replace('_', ' ').title()}",
                fontsize=16,
                fontweight="bold",
                pad=20,
                color="#333333",
            )
        
        ax.set_xlabel('Model', fontsize=12, labelpad=12, color="#555555", fontweight='semibold')
        ax.set_ylabel(score.replace('_', ' ').title(), fontsize=12, labelpad=12, color="#555555", fontweight='semibold')
        

        ax.yaxis.grid(True, linestyle="--", alpha=0.5, color="#AAAAAA", zorder=0)
        ax.set_axisbelow(True)
        

        ax.bar_label(bars, padding=5, fontsize=10, fontweight='bold', color="#333333")
        
        # Spine cleanup
        ax.spines["top"].set_visible(False)
        ax.spines["right"].set_visible(False)
        ax.spines["left"].set_color("#DDDDDD")
        ax.spines["bottom"].set_color("#DDDDDD")
        
        ax.tick_params(colors="#555555", labelsize=11)
        
        if len(models[col]) > 5:
            plt.xticks(rotation=45, ha="right")
        
        plt.tight_layout()
        plt.savefig(
                f"charts/{col}/{score}_comparison_chart.png",
                dpi=300,
                bbox_inches="tight",
                facecolor="white",
            )
        plt.close(fig)
        imgArr.append(Image.open(f"charts/{col}/{score}_comparison_chart.png"))
    #create combined charts
    w,h = imgArr[0].size
    combined = Image.new('RGB', (w * 2, h * 2), 'white')
    combined.paste(imgArr[0], (0, 0))   
    combined.paste(imgArr[1], (w, 0))     
    combined.paste(imgArr[2], (0, h)) 
    combined.paste(imgArr[3], (w, h))   
    combined.save(f"charts/{col}/combined_chart.png")