/**
 * 보탐정(보험 탐정) 애플리케이션과 구글 스프레드시트 연동을 위한 Apps Script
 * 설문조사 데이터 및 분석 결과를 자동으로 구글 시트에 저장
 * 
 * 설정 방법:
 * 1. script.google.com 에서 새 프로젝트 생성
 * 2. 이 코드를 붙여넣기
 * 3. 아래 SPREADSHEET_ID 를 실제 스프레드시트 ID로 변경
 * 4. 웹 앱으로 배포하여 webhook URL 생성
 */

// ===== 설정 부분 =====
const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID_HERE'; // 실제 스프레드시트 ID로 변경해주세요
const SURVEY_SHEET_NAME = '설문조사_데이터';
const ANALYSIS_SHEET_NAME = '분석_결과';
const CONSULTATION_SHEET_NAME = '상담_요청';

/**
 * 스프레드시트 초기 설정 함수
 * 필요한 시트들을 생성하고 헤더를 설정합니다.
 */
function setupSpreadsheet() {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    
    // 설문조사 데이터 시트 생성 및 설정
    let surveySheet = ss.getSheetByName(SURVEY_SHEET_NAME);
    if (!surveySheet) {
      surveySheet = ss.insertSheet(SURVEY_SHEET_NAME);
    }
    
    // 설문조사 헤더 설정
    const surveyHeaders = [
      '타임스탬프', '설문ID', '병원방문', '성별', '지역', '보험료범위', 
      '생년월일', '보험종류', '이름', '전화번호', '상담시간', '생성일'
    ];
    surveySheet.getRange(1, 1, 1, surveyHeaders.length).setValues([surveyHeaders]);
    surveySheet.getRange(1, 1, 1, surveyHeaders.length).setFontWeight('bold');
    
    // 분석 결과 시트 생성 및 설정
    let analysisSheet = ss.getSheetByName(ANALYSIS_SHEET_NAME);
    if (!analysisSheet) {
      analysisSheet = ss.insertSheet(ANALYSIS_SHEET_NAME);
    }
    
    // 분석 결과 헤더 설정
    const analysisHeaders = [
      '타임스탬프', '설문ID', '점수', '또래평균', '또래중간값', '차이', 
      '연령', '연령그룹', '추천사항', '생성일'
    ];
    analysisSheet.getRange(1, 1, 1, analysisHeaders.length).setValues([analysisHeaders]);
    analysisSheet.getRange(1, 1, 1, analysisHeaders.length).setFontWeight('bold');
    
    // 상담 요청 시트 생성 및 설정
    let consultationSheet = ss.getSheetByName(CONSULTATION_SHEET_NAME);
    if (!consultationSheet) {
      consultationSheet = ss.insertSheet(CONSULTATION_SHEET_NAME);
    }
    
    // 상담 요청 헤더 설정
    const consultationHeaders = [
      '타임스탬프', '요청ID', '설문ID', '이름', '전화번호', '선호시간', 
      '메시지', '상태', '생성일'
    ];
    consultationSheet.getRange(1, 1, 1, consultationHeaders.length).setValues([consultationHeaders]);
    consultationSheet.getRange(1, 1, 1, consultationHeaders.length).setFontWeight('bold');
    
    // 자동 필터 적용
    surveySheet.getRange(1, 1, 1, surveyHeaders.length).autoFilter();
    analysisSheet.getRange(1, 1, 1, analysisHeaders.length).autoFilter();
    consultationSheet.getRange(1, 1, 1, consultationHeaders.length).autoFilter();
    
    console.log('스프레드시트 초기 설정 완료');
    
  } catch (error) {
    console.error('스프레드시트 설정 오류:', error);
  }
}

/**
 * 웹 앱 엔드포인트 - POST 요청 처리
 * 보탐정 애플리케이션에서 데이터를 받아 처리합니다.
 */
function doPost(e) {
  try {
    // CORS 헤더 설정
    const response = {
      success: false,
      message: '데이터 처리 실패'
    };
    
    if (!e.postData || !e.postData.contents) {
      response.message = '잘못된 요청 형식';
      return ContentService
        .createTextOutput(JSON.stringify(response))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    const requestData = JSON.parse(e.postData.contents);
    const { type, data } = requestData;
    
    switch (type) {
      case 'survey':
        response.success = saveSurveyData(data);
        response.message = response.success ? '설문 데이터 저장 완료' : '설문 데이터 저장 실패';
        break;
        
      case 'analysis':
        response.success = saveAnalysisData(data);
        response.message = response.success ? '분석 결과 저장 완료' : '분석 결과 저장 실패';
        break;
        
      case 'consultation':
        response.success = saveConsultationData(data);
        response.message = response.success ? '상담 요청 저장 완료' : '상담 요청 저장 실패';
        break;
        
      default:
        response.message = '알 수 없는 데이터 타입';
    }
    
    return ContentService
      .createTextOutput(JSON.stringify(response))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    console.error('doPost 오류:', error);
    return ContentService
      .createTextOutput(JSON.stringify({
        success: false,
        message: '서버 오류 발생: ' + error.message
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * GET 요청 처리 - 데이터 조회
 */
function doGet(e) {
  try {
    const action = e.parameter.action || 'stats';
    
    let responseData = {};
    
    switch (action) {
      case 'stats':
        responseData = getStatistics();
        break;
      case 'recent':
        responseData = getRecentData(parseInt(e.parameter.limit) || 10);
        break;
      default:
        responseData = { error: '알 수 없는 액션' };
    }
    
    return ContentService
      .createTextOutput(JSON.stringify(responseData))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    console.error('doGet 오류:', error);
    return ContentService
      .createTextOutput(JSON.stringify({
        error: '데이터 조회 실패: ' + error.message
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * 설문조사 데이터를 스프레드시트에 저장
 */
function saveSurveyData(surveyData) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(SURVEY_SHEET_NAME);
    
    if (!sheet) {
      console.error('설문조사 시트를 찾을 수 없습니다');
      return false;
    }
    
    const timestamp = new Date();
    const rowData = [
      timestamp,
      surveyData.id || generateId(),
      surveyData.hospitalVisits || '',
      surveyData.gender || '',
      surveyData.region || '',
      surveyData.premiumRange || '',
      surveyData.birthDate || '',
      Array.isArray(surveyData.insuranceTypes) ? surveyData.insuranceTypes.join(', ') : '',
      surveyData.name || '',
      surveyData.phone || '',
      surveyData.consultationTime || '',
      timestamp
    ];
    
    sheet.appendRow(rowData);
    
    // 데이터 검증 및 포맷팅
    const lastRow = sheet.getLastRow();
    sheet.getRange(lastRow, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    sheet.getRange(lastRow, 12).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    
    console.log('설문조사 데이터 저장 완료:', surveyData.id);
    return true;
    
  } catch (error) {
    console.error('설문조사 데이터 저장 오류:', error);
    return false;
  }
}

/**
 * 분석 결과를 스프레드시트에 저장
 */
function saveAnalysisData(analysisData) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(ANALYSIS_SHEET_NAME);
    
    if (!sheet) {
      console.error('분석 결과 시트를 찾을 수 없습니다');
      return false;
    }
    
    const timestamp = new Date();
    const rowData = [
      timestamp,
      analysisData.surveyResponseId || '',
      analysisData.score || 0,
      analysisData.peerAverage || 0,
      analysisData.peerMedian || 0,
      analysisData.difference || 0,
      analysisData.age || 0,
      analysisData.ageGroup || '',
      Array.isArray(analysisData.recommendations) ? analysisData.recommendations.join(' | ') : '',
      timestamp
    ];
    
    sheet.appendRow(rowData);
    
    // 데이터 포맷팅
    const lastRow = sheet.getLastRow();
    sheet.getRange(lastRow, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    sheet.getRange(lastRow, 10).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    sheet.getRange(lastRow, 3, 1, 4).setNumberFormat('#,##0');
    
    console.log('분석 결과 저장 완료:', analysisData.surveyResponseId);
    return true;
    
  } catch (error) {
    console.error('분석 결과 저장 오류:', error);
    return false;
  }
}

/**
 * 상담 요청을 스프레드시트에 저장
 */
function saveConsultationData(consultationData) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(CONSULTATION_SHEET_NAME);
    
    if (!sheet) {
      console.error('상담 요청 시트를 찾을 수 없습니다');
      return false;
    }
    
    const timestamp = new Date();
    const rowData = [
      timestamp,
      consultationData.id || generateId(),
      consultationData.surveyResponseId || '',
      consultationData.name || '',
      consultationData.phone || '',
      consultationData.preferredTime || '',
      consultationData.message || '',
      '새로운 요청',
      timestamp
    ];
    
    sheet.appendRow(rowData);
    
    // 데이터 포맷팅
    const lastRow = sheet.getLastRow();
    sheet.getRange(lastRow, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    sheet.getRange(lastRow, 9).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    
    // 새로운 상담 요청 알림 (선택사항)
    sendNotification('새로운 상담 요청', `${consultationData.name}님이 상담을 요청하셨습니다.`);
    
    console.log('상담 요청 저장 완료:', consultationData.id);
    return true;
    
  } catch (error) {
    console.error('상담 요청 저장 오류:', error);
    return false;
  }
}

/**
 * 통계 데이터 조회
 */
function getStatistics() {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    
    // 설문조사 통계
    const surveySheet = ss.getSheetByName(SURVEY_SHEET_NAME);
    const surveyData = surveySheet.getRange(2, 1, surveySheet.getLastRow() - 1, 12).getValues();
    
    // 분석 결과 통계
    const analysisSheet = ss.getSheetByName(ANALYSIS_SHEET_NAME);
    const analysisData = analysisSheet.getRange(2, 1, analysisSheet.getLastRow() - 1, 10).getValues();
    
    // 상담 요청 통계
    const consultationSheet = ss.getSheetByName(CONSULTATION_SHEET_NAME);
    const consultationData = consultationSheet.getRange(2, 1, consultationSheet.getLastRow() - 1, 9).getValues();
    
    const statistics = {
      totalSurveys: surveyData.length,
      totalAnalyses: analysisData.length,
      totalConsultations: consultationData.length,
      averageScore: analysisData.length > 0 ? 
        analysisData.reduce((sum, row) => sum + (row[2] || 0), 0) / analysisData.length : 0,
      recentSurveys: surveyData.slice(-5).map(row => ({
        timestamp: row[0],
        name: row[8],
        region: row[4],
        score: null // 분석 데이터에서 찾아야 함
      })),
      regionStats: getRegionStatistics(surveyData),
      genderStats: getGenderStatistics(surveyData)
    };
    
    return statistics;
    
  } catch (error) {
    console.error('통계 조회 오류:', error);
    return { error: '통계 조회 실패' };
  }
}

/**
 * 최근 데이터 조회
 */
function getRecentData(limit = 10) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const surveySheet = ss.getSheetByName(SURVEY_SHEET_NAME);
    
    const lastRow = surveySheet.getLastRow();
    if (lastRow <= 1) {
      return { surveys: [] };
    }
    
    const startRow = Math.max(2, lastRow - limit + 1);
    const data = surveySheet.getRange(startRow, 1, lastRow - startRow + 1, 12).getValues();
    
    const surveys = data.map(row => ({
      timestamp: row[0],
      id: row[1],
      hospitalVisits: row[2],
      gender: row[3],
      region: row[4],
      premiumRange: row[5],
      birthDate: row[6],
      insuranceTypes: row[7],
      name: row[8],
      phone: row[9],
      consultationTime: row[10]
    }));
    
    return { surveys: surveys.reverse() };
    
  } catch (error) {
    console.error('최근 데이터 조회 오류:', error);
    return { error: '데이터 조회 실패' };
  }
}

/**
 * 지역별 통계 계산
 */
function getRegionStatistics(surveyData) {
  const regionCounts = {};
  
  surveyData.forEach(row => {
    const region = row[4] || '미지정';
    regionCounts[region] = (regionCounts[region] || 0) + 1;
  });
  
  return regionCounts;
}

/**
 * 성별 통계 계산
 */
function getGenderStatistics(surveyData) {
  const genderCounts = {};
  
  surveyData.forEach(row => {
    const gender = row[3] || '미지정';
    genderCounts[gender] = (genderCounts[gender] || 0) + 1;
  });
  
  return genderCounts;
}

/**
 * 고유 ID 생성
 */
function generateId() {
  return 'ID_' + Utilities.getUuid().replace(/-/g, '').substring(0, 10);
}

/**
 * 알림 전송 (선택사항)
 */
function sendNotification(title, message) {
  try {
    // 이메일 알림 (필요시 활성화)
    // const email = 'admin@example.com';
    // GmailApp.sendEmail(email, title, message);
    
    console.log('알림:', title, message);
  } catch (error) {
    console.error('알림 전송 오류:', error);
  }
}

/**
 * 테스트 함수 - 수동 실행용
 */
function testWebhook() {
  const testData = {
    type: 'survey',
    data: {
      id: 'TEST_001',
      hospitalVisits: 'yes',
      gender: 'female',
      region: '서울',
      premiumRange: '50k-100k',
      birthDate: '900101',
      insuranceTypes: ['health', 'life'],
      name: '홍길동',
      phone: '010-1234-5678',
      consultationTime: 'morning'
    }
  };
  
  const result = saveSurveyData(testData.data);
  console.log('테스트 결과:', result);
}

/**
 * 데이터 백업 함수
 */
function backupData() {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const backupName = `보탐정_백업_${Utilities.formatDate(new Date(), 'GMT+9', 'yyyyMMdd_HHmmss')}`;
    
    const backupFile = ss.copy(backupName);
    
    // 백업 폴더로 이동 (선택사항)
    // const backupFolder = DriveApp.getFolderById('BACKUP_FOLDER_ID');
    // backupFolder.addFile(DriveApp.getFileById(backupFile.getId()));
    
    console.log('데이터 백업 완료:', backupName);
    return backupFile.getId();
    
  } catch (error) {
    console.error('백업 오류:', error);
    return null;
  }
}

/**
 * 주간 보고서 생성
 */
function generateWeeklyReport() {
  try {
    const stats = getStatistics();
    const report = `
=== 보탐정 주간 보고서 ===
기간: ${Utilities.formatDate(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), 'GMT+9', 'yyyy-MM-dd')} ~ ${Utilities.formatDate(new Date(), 'GMT+9', 'yyyy-MM-dd')}

📊 통계:
- 총 설문 수: ${stats.totalSurveys}
- 총 분석 수: ${stats.totalAnalyses}
- 총 상담 요청: ${stats.totalConsultations}
- 평균 점수: ${Math.round(stats.averageScore)}

🏙️ 지역별 현황:
${Object.entries(stats.regionStats).map(([region, count]) => `- ${region}: ${count}건`).join('\n')}

👥 성별 현황:
${Object.entries(stats.genderStats).map(([gender, count]) => `- ${gender}: ${count}건`).join('\n')}
    `;
    
    console.log(report);
    
    // 이메일로 보고서 전송 (필요시 활성화)
    // GmailApp.sendEmail('admin@example.com', '보탐정 주간 보고서', report);
    
    return report;
    
  } catch (error) {
    console.error('보고서 생성 오류:', error);
    return null;
  }
}

/**
 * 자동화된 트리거 설정
 * 이 함수를 한 번 실행하여 자동화 설정
 */
function setupTriggers() {
  // 기존 트리거 삭제
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(trigger => ScriptApp.deleteTrigger(trigger));
  
  // 매일 자정 백업
  ScriptApp.newTrigger('backupData')
    .timeBased()
    .everyDays(1)
    .atHour(0)
    .create();
  
  // 매주 월요일 오전 9시 보고서
  ScriptApp.newTrigger('generateWeeklyReport')
    .timeBased()
    .onWeekDay(ScriptApp.WeekDay.MONDAY)
    .atHour(9)
    .create();
  
  console.log('트리거 설정 완료');
}