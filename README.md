Project Information

개발 기간: 2023.09 ~ 2023.12

담당 역할: AI Model Development

프로젝트명: 요기서 놀자

Tech Stack

Category

Technology

AI / ML

Python, CatBoost

Data Processing

Pandas

Backend

Node.js, Express

Frontend

EJS, JavaScript, Bootstrap, jQuery

Database

MySQL

Map API

Naver Maps API

AI Pipeline

사용자 프로필 데이터 입력

지역별 관광지 후보군 추출

사용자 정보 및 관광지 특성 결합

결측치 처리 및 입력 특성 정렬

CatBoost Regressor 기반 점수 예측

예측 점수 기준 내림차순 정렬

상위 최대 10개 관광지 추천

JSON 형식으로 웹 서버에 결과 반환

Dataset

Dataset

Records

Original Visit Area Data

20,796

Destination Candidate Data

664

Model Input Features

23

Main Features

Personalized Destination Recommendation

User Profile Management

Python and Node.js Integration

Map-based Destination Visualization

Travel Schedule Management

Travel Course Management

Project Structure

Travel-Recommendation-System/
├── model/
│   ├── predict.py
│   ├── catboost_model_A.pkl
│   └── datasets
├── lib/
│   └── db.js
├── views/
├── public/
├── server.js
├── package.json
└── README.md

My Contribution

여행 데이터 분석 및 전처리

CatBoost 기반 AI 추천 모델 개발

사용자 및 관광지 특성 기반 예측 데이터 구성

예측 점수 기반 Top-K 추천 알고리즘 구현

AI 추론 파이프라인 구성
