from catboost import CatBoostRegressor
from getData import getDataLocal
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import KFold, cross_val_score, train_test_split

for col in ['humidity','temperature','pressure','light_intensity']:
    model = ''
    if col == 'humidity':
        model = RandomForestRegressor(
            n_jobs=-1,
            random_state=42,
            max_depth=12,
            n_estimators=500
        )
    if col == 'temperature':
        model = CatBoostRegressor(
            random_state=42,
            verbose=False,
            thread_count=-1,
            depth=12,
                learning_rate=0.15,
        )
    if col == 'pressure':
        model = CatBoostRegressor(
            random_state=42,
            verbose=False,
            thread_count=-1,
            depth=12,
            learning_rate=0.15,
        )
    if col == 'light_intensity':
        model = RandomForestRegressor(
            n_jobs=-1,
            random_state=42,
            max_depth=12,
            n_estimators=500
        )
    x,y = getDataLocal(col)
    x_train,x_test,y_train,y_test = train_test_split(x,y,test_size=0.2,random_state=42,shuffle=False)
    kf = KFold(n_splits=5,shuffle=True,random_state=42)
    model.fit(x_train,y_train)
    scoreArr = ['neg_root_mean_squared_error','r2','neg_mean_absolute_error',"neg_mean_absolute_percentage_error"]
    if col == 'light_intensity':
        scoreArr.remove("neg_mean_absolute_percentage_error")
    for score in scoreArr:
        scores = cross_val_score(model,x_test,y_test,cv=kf,scoring=score)
        print(f'{col} MODEL {score}: {scores.mean():.2f} (+/- {scores.std():.2f})')
    #ignore MAPE for light_intensity 