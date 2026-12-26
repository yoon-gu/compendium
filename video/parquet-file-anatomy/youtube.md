Parquet 파일은 왜 끝부터 읽나, 32행짜리 표로 해부한 파일 구조와 건너뛰기 (Miles Cole)
태그: Parquet, 파케이, Apache Parquet, Parquet 파일 구조, Anatomy of a Parquet file, Miles Cole, 컬럼형 저장, columnar storage, 행 그룹, row group, 컬럼 청크, column chunk, 페이지 인덱스, page index, 딕셔너리 인코딩, dictionary encoding, 블룸 필터, bloom filter, 푸터, footer, 메타데이터, predicate pushdown, 데이터 스키핑, data skipping, 정렬, Z-order, Delta Lake, Iceberg, Spark, DuckDB, pyarrow, 데이터 엔지니어링, 데이터 레이크, 레이크하우스, Databricks, 쿼리 최적화, CSV, 빅데이터, 데이터 엔지니어, 열 지향 저장, Parquet 블룸 필터, min max 통계, parquet-java, Lakehouse, 데이터 웨어하우스, 듣는편람

Parquet 파일은 왜 빠를까요? 컬럼 단위로 저장해서라는 답은 맞지만, 그게 파일 안에서 어떤 모양인지 본 적이 있으신가요?
Databricks의 Miles Cole이 만든 대화형 도구 "Anatomy of a Parquet file"을 15장면으로 풀어 읽습니다. 32행짜리 주문 표 하나를 Parquet 파일로 쓰고, 바이트 지도를 앞에서 뒤로 훑은 다음, 쿼리가 무엇을 읽고 무엇을 건너뛰는지 직접 돌려 본 숫자로 설명합니다.

핵심은 이렇습니다. Parquet이 빠르다는 말은 정확히는 덜 읽는다는 말입니다. 읽는 쪽은 파일의 마지막 8바이트에서 시작합니다. 푸터를 읽고, 필요한 컬럼만 고르고, 최솟값과 최댓값으로 행 그룹을 거르고, 딕셔너리와 블룸 필터로 한 번 더 거르고, 페이지 인덱스로 페이지를 거릅니다. 데이터는 맨 마지막에 읽습니다.

도구를 기본 설정으로 돌린 숫자입니다. 파일은 4,588바이트이고 그 가운데 62%가 메타데이터입니다. 지역이 West인 주문을 찾는 쿼리는 622바이트를 읽었는데, 쓰기 전에 지역으로 정렬하면 154바이트로 줄었습니다. 대신 27번 주문을 찾는 쿼리는 188바이트에서 557바이트로 늘었고, 블룸 필터를 켜자 363바이트가 됐습니다.

걸러 들을 곳도 있습니다. 이 도구는 일부러 단순하게 그린 모형입니다. 메타데이터 62%는 표가 32행이라서 나온 비율이고, 행 그룹과 페이지를 바이트가 아닌 행 수로 잘랐으며, 압축률과 푸터 크기는 어림값입니다. 바이트 숫자는 2026년 12월 26일에 직접 돌려 본 값이라 도구가 바뀌면 달라질 수 있습니다.

이런 분께 맞습니다
- Parquet을 날마다 쓰지만 파일 안을 들여다본 적은 없는 데이터 엔지니어
- 행 그룹 크기, 정렬 키, 블룸 필터를 무엇을 보고 정할지 궁금한 분
- Delta Lake나 Iceberg의 데이터 스키핑이 바닥에서 어떻게 돌아가는지 알고 싶은 분

{챕터}

원문(영어): https://milescole.dev/playground/parquet-file-anatomy/
한국어 번역·정리 노트: https://yoon-gu.github.io/compendium/notes/parquet-file-anatomy/
함께 보기, 표의 열마다 성질이 다르다는 점을 생성 모델로 다룬 TabDiff: https://youtu.be/9BapjlmT0RU

화면의 그림과 애니메이션은 원문 도구의 화면을 쓰지 않고 새로 그렸습니다. 바이트 숫자는 도구를 직접 돌려 얻었습니다. 파일 지도의 조각 높이, 페이지 경계 띠, 블룸 필터 격자는 모양만 그린 것이고 화면에 따로 적었습니다.

AI 사용 안내: 원문 정리와 대본 작성에 AI(Claude)를 썼고, 나레이션은 AI 음성(Typecast)입니다.

듣는편람은 읽을 만한 글을 골라 한국어로 풀어 읽어 주는 채널입니다. 구독하시면 매주 한 편씩 받아 보실 수 있어요.

#Parquet #데이터엔지니어링 #데이터레이크
