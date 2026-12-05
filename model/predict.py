import sys
import pandas as pd
import pickle
import json

model_filename = "/home/t23317/svr/v0.5/src/model/catboost_model_A.pkl"
path = '/home/t23317/svr/v0.5/src/model'

with open(model_filename, "rb") as model_file:
    modela = pickle.load(model_file)

def predict(input_data):
    # 입력 데이터를 DataFrame으로 변환
    data2 = pd.DataFrame([input_data])

    # 필요한 전처리 작업 수행 (예시: input_df['new_column'] = preprocess_function(input_df['old_column']))
    info = pd.read_csv(path + '/관광지 추천시스템 Testset_A- 여행지 정보.csv')

    result = []

    # 데이터 전처리 및 준비
    # ...
    final_df = pd.DataFrame(columns = ['VISIT_AREA_NM', 'SIDO', 'GUNGU', 'VISIT_AREA_TYPE_CD',
           'TRAVEL_MISSION_PRIORITY', 'GENDER', 'AGE_GRP', 'INCOME',
           'TRAVEL_STYL_1', 'TRAVEL_STYL_2', 'TRAVEL_STYL_3', 'TRAVEL_STYL_4',
           'TRAVEL_STYL_5', 'TRAVEL_STYL_6', 'TRAVEL_STYL_7', 'TRAVEL_STYL_8',
           'TRAVEL_MOTIVE_1', 'TRAVEL_NUM', 'TRAVEL_COMPANIONS_NUM',
           'RESIDENCE_TIME_MIN_mean', 'RCMDTN_INTENTION_mean', 'REVISIT_YN_mean',
           'TRAVEL_COMPANIONS_NUM_mean', 'REVISIT_INTENTION_mean']) #빈 데이터프레임에 내용 추가
    ####### 시/도 군/구 별 자료 수집
    #temp = data1['sido_gungu_list'][i].replace("[","").replace("]","").replace("\'","").replace(", ",",")
   # places_list = list(map(str, temp.split(",")))



    info_df = info[(info['SIDO'] == data2['SIDO'].iloc[0]) & (info['GUNGU'] == data2['GUNGU'].iloc[0])] .copy()

    #info_df.drop(['SIDO'], inplace = True, axis = 1)
    info_df.reset_index(inplace = True, drop = True)
    data2 = data2.drop(['GUNGU'], axis =1)
    data2 = data2.drop(['SIDO'], axis =1)
    info_df.fillna('unknown', inplace=True)

    df = pd.concat([data2, info_df], axis = 1)
    df = df[['VISIT_AREA_NM', 'SIDO', 'GUNGU', 'VISIT_AREA_TYPE_CD',
       'TRAVEL_MISSION_PRIORITY', 'GENDER', 'AGE_GRP', 'INCOME',
       'TRAVEL_STYL_1', 'TRAVEL_STYL_2', 'TRAVEL_STYL_3', 'TRAVEL_STYL_4',
       'TRAVEL_STYL_5', 'TRAVEL_STYL_6', 'TRAVEL_STYL_7', 'TRAVEL_STYL_8',
       'TRAVEL_MOTIVE_1', 'TRAVEL_NUM', 'TRAVEL_COMPANIONS_NUM',
       'RESIDENCE_TIME_MIN_mean', 'RCMDTN_INTENTION_mean', 'REVISIT_YN_mean',
       'TRAVEL_COMPANIONS_NUM_mean', 'REVISIT_INTENTION_mean']] # 변수정렬
    df['VISIT_AREA_TYPE_CD'] = df['VISIT_AREA_TYPE_CD'].astype('string')
    final_df = pd.concat([final_df, df], axis = 0)
    final_df.reset_index(drop = True, inplace = True)
    final_df.drop_duplicates(['VISIT_AREA_NM'], inplace = True)
    
    
    
    # 모델 예측 수행
    for column in final_df.columns:
        if final_df[column].isnull().any():  # 컬럼에 결측치가 있는지 확인
            if column in data2.columns:
            # user_input에 같은 이름의 컬럼이 있으면 그 값을 사용하여 결측치를 채웁니다.
                final_df[column].fillna(data2[column].iloc[0], inplace=True)
            else:
            # user_input에 해당 컬럼이 없으면 기본값으로 채울 수 있습니다.
            # 이 예에서는 'unknown'이라는 문자열을 사용하고 있습니다.
            # 이 부분은 상황에 맞게 적절한 기본값으로 대체해야 합니다.
                final_df[column].fillna('unknown', inplace=True)

    y_pred = modela.predict(final_df)
    y_pred = pd.DataFrame(y_pred, columns = ['y_pred'])
    test_df1 = pd.concat([final_df, y_pred], axis = 1)
    test_df1.sort_values(by = ['y_pred'], axis = 0, ascending=False, inplace = True) # 예측치가 높은 순대로 정렬

    test_df1 = test_df1.iloc[0:10,] #상위 10개 관광지 추천

    visiting_candidates = list(test_df1['VISIT_AREA_NM'])
    #return(visiting_candidates)

    visiting_candidates_df = pd.DataFrame(visiting_candidates, columns=['VISIT_AREA_NM'])

# DataFrame을 CSV 파일로 저장
    #visiting_candidates_df.to_csv('C:/Users/USER/Desktop/visiting_candidates.csv', index=False, encoding='utf-8-sig')


# CSV 파일들을 불러오기
    #visiting_candidates_df = pd.read_csv('C:/Users/USER/Desktop/visiting_candidates.csv')
    #visit_area_info_df = pd.read_csv('C:/Users/USER/Desktop/277.국내 여행로그 데이터(수도권)/01-1.정식개방데이터/Training/01.원천데이터/TS_csv/tn_visit_area_info_방문지정보_A.csv')

# VISIT_AREA_NM 열을 기준으로 두 데이터프레임을 병합
# 이 때, tn_visit_area_info_방문지정보_A 데이터프레임에서 'X_COORD' 및 'Y_COORD' 열만 가져옵니다.
    #merged_df = visiting_candidates_df.merge(visit_area_info_df[['VISIT_AREA_NM', 'X_COORD', 'Y_COORD']],
                                         #on='VISIT_AREA_NM', 
                                       # how='left')
    #merged_df.drop_duplicates(subset='VISIT_AREA_NM', keep='first', inplace=True)
# 병합된 데이터프레임을 새로운 CSV 파일로 저장
    #merged_df.to_csv('/visiting_candidates_with_coords2.csv', index=False, encoding='utf-8-sig')
    return visiting_candidates

if __name__ == "__main__":
    # Node.js 서버로부터 전달받은 JSON 데이터를 파싱
    input_data = json.loads(sys.argv[1])

    # 데이터 처리
    prediction = predict(input_data)
    #\print("Debug before sending toa Node.js:", prediction, file=sys.stderr)
    # 결과를 JSON 형태로 출력
    #print(json.dumps(prediction,ensure_ascii=False))
    encoded_result = json.dumps(prediction, ensure_ascii=False).encode('utf8')

# stdout을 통해 인코딩된 결과를 Node.js에 전송합니다.
    sys.stdout.buffer.write(encoded_result)