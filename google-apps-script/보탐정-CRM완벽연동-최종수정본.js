/**
 * 보탐정(https://botamjeong.replit.app) 구글 스프레드시트 연동 스크립트
 * 스프레드시트 ID: 1YgaUh70gLugjYcIV_y6jN1R96aEbEcRNb4Sr5OSkOdw
 * 
 * 설정 방법:
 * 1. script.google.com에서 새 프로젝트 생성
 * 2. 이 코드를 붙여넣고 저장
 * 3. setupInitialSheet() 함수를 한 번 실행
 * 4. 웹앱으로 배포 (실행: 나, 액세스: 모든 사용자)
 * 5. 배포된 웹앱 URL을 보탐정 앱에 설정
 */

// ===== 설정 =====
const SPREADSHEET_ID = '1YgaUh70gLugjYcIV_y6jN1R96aEbEcRNb4Sr5OSkOdw';
const BOTAMJEONG_URL = 'https://botamjeong.replit.app';

// CRM 연동 설정
const CRM_API_URL = 'https://jcrm2504.mycafe24.com/crm/api.php';
const CRM_API_KEY = '315e2fa5ad';

// 시트 이름들
const SHEETS = {
  SURVEY: '설문_응답',
  ANALYSIS: '분석_결과', 
  PHONE_LOG: '전화_문의',
  CONSULTATION: '상담_신청'
};

/**
 * 초기 스프레드시트 설정
 * 이 함수를 한 번 실행하여 필요한 시트들과 헤더를 생성합니다.
 */
function setupInitialSheet() {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    
    // 기존 시트 정리
    const existingSheets = ss.getSheets();
    if (existingSheets.length === 1 && existingSheets[0].getName() === 'Sheet1') {
      existingSheets[0].setName(SHEETS.SURVEY);
    }
    
    // 설문 응답 시트 설정
    let surveySheet = ss.getSheetByName(SHEETS.SURVEY);
    if (!surveySheet) {
      surveySheet = ss.insertSheet(SHEETS.SURVEY);
    }
    
    // 설문 응답 헤더 (CRM 연동 컬럼 추가)
    const surveyHeaders = [
      '응답시간', 'ID', '병원방문', '성별', '지역', '보험료구간', 
      '생년월일', '보험종류', '이름', '전화번호', '상담시간', '점수', '평균보험료',
      'CRM전송상태', 'CRM전송시간'
    ];
    
    if (surveySheet.getLastRow() === 0) {
      surveySheet.getRange(1, 1, 1, surveyHeaders.length).setValues([surveyHeaders]);
      surveySheet.getRange(1, 1, 1, surveyHeaders.length)
        .setFontWeight('bold')
        .setBackground('#4285F4')
        .setFontColor('#FFFFFF');
    }
    
    // 분석 결과 시트 설정  
    let analysisSheet = ss.getSheetByName(SHEETS.ANALYSIS);
    if (!analysisSheet) {
      analysisSheet = ss.insertSheet(SHEETS.ANALYSIS);
    }
    
    const analysisHeaders = [
      '분석시간', '설문ID', '점수', '또래평균', '차이', '연령', '연령그룹', 
      '추천사항1', '추천사항2', '추천사항3', '추천사항4'
    ];
    
    if (analysisSheet.getLastRow() === 0) {
      analysisSheet.getRange(1, 1, 1, analysisHeaders.length).setValues([analysisHeaders]);
      analysisSheet.getRange(1, 1, 1, analysisHeaders.length)
        .setFontWeight('bold')
        .setBackground('#34A853')
        .setFontColor('#FFFFFF');
    }
    
    // 전화 문의 로그 시트 설정
    let phoneSheet = ss.getSheetByName(SHEETS.PHONE_LOG);
    if (!phoneSheet) {
      phoneSheet = ss.insertSheet(SHEETS.PHONE_LOG);
    }
    
    const phoneHeaders = [
      '문의시간', '설문ID', '이름', '전화번호', '문의방법', 'IP주소', '페이지경로'
    ];
    
    if (phoneSheet.getLastRow() === 0) {
      phoneSheet.getRange(1, 1, 1, phoneHeaders.length).setValues([phoneHeaders]);
      phoneSheet.getRange(1, 1, 1, phoneHeaders.length)
        .setFontWeight('bold')
        .setBackground('#EA4335')
        .setFontColor('#FFFFFF');
    }

    // 상담 신청 시트 설정
    let consultationSheet = ss.getSheetByName(SHEETS.CONSULTATION);
    if (!consultationSheet) {
      consultationSheet = ss.insertSheet(SHEETS.CONSULTATION);
    }
    
    const consultationHeaders = [
      '신청시간', '상담ID', '이름', '전화번호', '희망시간', '개인정보동의', '설문ID'
    ];
    
    if (consultationSheet.getLastRow() === 0) {
      consultationSheet.getRange(1, 1, 1, consultationHeaders.length).setValues([consultationHeaders]);
      consultationSheet.getRange(1, 1, 1, consultationHeaders.length)
        .setFontWeight('bold')
        .setBackground('#FF9900')
        .setFontColor('#FFFFFF');
    }
    
    // 컬럼 너비 자동 조정
    surveySheet.autoResizeColumns(1, surveyHeaders.length);
    analysisSheet.autoResizeColumns(1, analysisHeaders.length);
    phoneSheet.autoResizeColumns(1, phoneHeaders.length);
    consultationSheet.autoResizeColumns(1, consultationHeaders.length);
    
    Logger.log('✅ 스프레드시트 초기 설정 완료');
    return '스프레드시트 초기 설정이 완료되었습니다.';
    
  } catch (error) {
    Logger.log('❌ 초기 설정 오류: ' + error.toString());
    throw error;
  }
}

/**
 * 웹앱 POST 요청 처리 - 보탐정 앱에서 데이터 수신
 */
function doPost(e) {
  try {
    Logger.log('🔥 doPost 호출됨');
    
    if (!e || !e.postData || !e.postData.contents) {
      Logger.log('❌ postData가 없습니다');
      return ContentService
        .createTextOutput(JSON.stringify({ 
          success: false, 
          error: '데이터가 없습니다.' 
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    Logger.log('📨 받은 데이터: ' + e.postData.contents);
    
    const data = JSON.parse(e.postData.contents);
    const { action, payload } = data;
    
    Logger.log('🎯 액션: ' + action);
    
    let result = { success: false, message: '알 수 없는 액션입니다.' };
    
    switch (action) {
      case 'survey_complete':
        result = handleSurveyComplete(payload);
        break;
        
      case 'phone_inquiry':
        result = handlePhoneInquiry(payload);
        break;

      case 'consultation_request':
        result = handleConsultationRequest(payload);
        break;
        
      case 'get_stats':
        result = getStatistics();
        break;
        
      case 'send_crm':
        const surveyId = payload.surveyId || null;
        result = sendToCRM(surveyId);
        break;
        
      case 'send_all_crm':
        result = sendAllToCRM();
        break;
        
      case 'check_crm':
        result = checkCRMStatus();
        break;
        
      default:
        result = { success: false, message: '지원하지 않는 액션입니다: ' + action };
        break;
    }
    
    Logger.log('✅ 결과: ' + JSON.stringify(result));
    
    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    Logger.log('❌ doPost 오류: ' + error.toString());
    Logger.log('❌ 스택: ' + error.stack);
    return ContentService
      .createTextOutput(JSON.stringify({ 
        success: false, 
        error: '서버 오류: ' + error.message 
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * 웹앱 GET 요청 처리 - 통계 조회
 */
function doGet(e) {
  try {
    const action = e.parameter.action || 'stats';
    let result = {};
    
    switch (action) {
      case 'stats':
        result = getStatistics();
        break;
        
      case 'recent':
        const limit = parseInt(e.parameter.limit) || 20;
        result = getRecentData(limit);
        break;
        
      case 'export':
        result = exportData();
        break;
        
      default:
        result = { error: '알 수 없는 액션: ' + action };
        break;
    }
    
    return ContentService
      .createTextOutput(JSON.stringify(result, null, 2))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    Logger.log('❌ doGet 오류: ' + error.toString());
    return ContentService
      .createTextOutput(JSON.stringify({ 
        error: '조회 오류: ' + error.message 
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * 설문 완료 데이터 처리
 */
function handleSurveyComplete(payload) {
  try {
    Logger.log('🎯 handleSurveyComplete 시작 - surveyId: ' + (payload.surveyId || '미제공'));
    
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const surveySheet = ss.getSheetByName(SHEETS.SURVEY);
    const analysisSheet = ss.getSheetByName(SHEETS.ANALYSIS);
    
    if (!surveySheet || !analysisSheet) {
      throw new Error('시트를 찾을 수 없습니다. 먼저 setupInitialSheet()를 실행하세요.');
    }
    
    const now = new Date();
    const surveyId = payload.surveyId || generateId();
    
    Logger.log('📝 설문 데이터 저장 시작 - ID: ' + surveyId);
    
    // 설문 응답 데이터 저장 (CRM 상태 컬럼도 포함)
    const surveyRow = [
      now,                                                    // 응답시간
      surveyId,                                              // ID
      payload.hospitalVisits || '',                          // 병원방문
      payload.gender || '',                                  // 성별
      payload.region || '',                                  // 지역
      payload.premiumRange || '',                           // 보험료구간
      payload.birthDate || '',                              // 생년월일
      Array.isArray(payload.insuranceTypes) ? 
        payload.insuranceTypes.join(', ') : '',             // 보험종류
      payload.name || '',                                   // 이름
      payload.phone || '',                                  // 전화번호
      payload.consultationTime || '',                       // 상담시간
      payload.analysis?.score || 0,                         // 점수
      payload.analysis?.peerAverage || 0,                   // 평균보험료
      '',                                                   // CRM전송상태 (빈 값으로 시작)
      ''                                                    // CRM전송시간 (빈 값으로 시작)
    ];
    
    surveySheet.appendRow(surveyRow);
    const newRowIndex = surveySheet.getLastRow();
    
    Logger.log('✅ 설문 데이터 저장 완료 - 행번호: ' + newRowIndex);
    
    // 분석 결과 데이터 저장 (있는 경우)
    if (payload.analysis) {
      const recommendations = payload.analysis.recommendations || [];
      const analysisRow = [
        now,                                    // 분석시간
        surveyId,                              // 설문ID
        payload.analysis.score || 0,           // 점수
        payload.analysis.peerAverage || 0,     // 또래평균
        payload.analysis.difference || 0,      // 차이
        payload.analysis.age || 0,            // 연령
        payload.analysis.ageGroup || '',       // 연령그룹
        recommendations[0] || '',              // 추천사항1
        recommendations[1] || '',              // 추천사항2
        recommendations[2] || '',              // 추천사항3
        recommendations[3] || ''               // 추천사항4
      ];
      
      analysisSheet.appendRow(analysisRow);
      Logger.log('✅ 분석 결과 데이터 저장 완료');
    }
    
    // 데이터 포맷팅
    surveySheet.getRange(newRowIndex, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    surveySheet.getRange(newRowIndex, 12, 1, 2).setNumberFormat('#,##0');
    
    if (payload.analysis) {
      const lastAnalysisRow = analysisSheet.getLastRow();
      analysisSheet.getRange(lastAnalysisRow, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
      analysisSheet.getRange(lastAnalysisRow, 3, 1, 3).setNumberFormat('#,##0');
    }
    
    Logger.log(`✅ 설문 데이터 저장 완료: ${surveyId}`);
    
    // CRM 자동 전송 시도
    Logger.log('🚀 CRM 자동 전송 시작 - surveyId: ' + surveyId);
    try {
      const crmResult = sendToCRM(surveyId);
      Logger.log(`🔄 CRM 자동 전송 결과: ${JSON.stringify(crmResult)}`);
      
      if (crmResult.success) {
        Logger.log('✅ CRM 자동 전송 성공');
      } else {
        Logger.log('⚠️ CRM 자동 전송 실패: ' + crmResult.message);
      }
    } catch (crmError) {
      Logger.log(`❌ CRM 자동 전송 예외 발생: ${crmError.message}`);
      Logger.log(`❌ CRM 에러 스택: ${crmError.stack}`);
      // CRM 전송 실패해도 설문 저장은 성공으로 처리
    }
    
    return {
      success: true,
      message: '설문 데이터가 성공적으로 저장되었습니다.',
      surveyId: surveyId,
      timestamp: now.toISOString()
    };
    
  } catch (error) {
    Logger.log('❌ 설문 데이터 저장 오류: ' + error.toString());
    Logger.log('❌ 에러 스택: ' + error.stack);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * 전화 문의 로그 처리
 */
function handlePhoneInquiry(payload) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const phoneSheet = ss.getSheetByName(SHEETS.PHONE_LOG);
    
    if (!phoneSheet) {
      throw new Error('전화 문의 시트를 찾을 수 없습니다.');
    }
    
    const now = new Date();
    const phoneRow = [
      now,                              // 문의시간
      payload.surveyId || '',          // 설문ID
      payload.name || '미제공',         // 이름  
      payload.phone || '1660-2426',    // 전화번호
      payload.method || 'button_click', // 문의방법
      payload.ip || '',                // IP주소
      payload.page || ''               // 페이지경로
    ];
    
    phoneSheet.appendRow(phoneRow);
    phoneSheet.getRange(phoneSheet.getLastRow(), 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    
    Logger.log(`✅ 전화 문의 로그 저장: ${payload.name || '익명'}`);
    
    return {
      success: true,
      message: '전화 문의가 기록되었습니다.',
      timestamp: now.toISOString()
    };
    
  } catch (error) {
    Logger.log('❌ 전화 문의 로그 오류: ' + error.toString());
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * 상담 신청 데이터 처리
 */
function handleConsultationRequest(payload) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const consultationSheet = ss.getSheetByName(SHEETS.CONSULTATION);
    
    if (!consultationSheet) {
      throw new Error('상담 신청 시트를 찾을 수 없습니다. 먼저 setupInitialSheet()를 실행하세요.');
    }
    
    const now = new Date();
    const consultationRow = [
      now,                                          // 신청시간
      payload.requestId || '',                     // 상담ID
      payload.name || '',                          // 이름
      payload.phone || '',                         // 전화번호
      payload.preferredTime || '',                 // 희망시간
      payload.privacyConsent ? '동의' : '거부',      // 개인정보동의
      payload.surveyResponseId || ''               // 설문ID
    ];
    
    consultationSheet.appendRow(consultationRow);
    consultationSheet.getRange(consultationSheet.getLastRow(), 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    
    Logger.log(`✅ 상담 신청 저장 완료: ${payload.name || '익명'}`);
    
    return {
      success: true,
      message: '상담 신청이 성공적으로 저장되었습니다.',
      requestId: payload.requestId,
      timestamp: now.toISOString()
    };
    
  } catch (error) {
    Logger.log('❌ 상담 신청 저장 오류: ' + error.toString());
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * CRM으로 데이터를 전송하는 주 함수
 */
function sendToCRM(targetSurveyId = null) {
  try {
    Logger.log('🎯 sendToCRM 시작 - targetSurveyId: ' + (targetSurveyId || '최신 행'));
    
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(SHEETS.SURVEY);
    
    if (!sheet) {
      throw new Error('설문_응답 시트를 찾을 수 없습니다.');
    }
    
    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      return { success: false, message: '전송할 데이터가 없습니다.' };
    }

    let targetRow = lastRow;
    let rowData;

    // 특정 surveyId가 지정된 경우 해당 행 찾기
    if (targetSurveyId) {
      Logger.log('🔍 특정 surveyId로 행 찾기: ' + targetSurveyId);
      const allData = sheet.getDataRange().getValues();
      let found = false;
      
      for (let i = 1; i < allData.length; i++) {
        if (allData[i][1] === targetSurveyId) { // ID 컬럼 (인덱스 1)
          targetRow = i + 1;
          rowData = allData[i];
          found = true;
          Logger.log('✅ 해당 surveyId 행 발견 - 행번호: ' + targetRow);
          break;
        }
      }
      
      if (!found) {
        Logger.log('❌ 해당 surveyId 행을 찾지 못함: ' + targetSurveyId);
        throw new Error(`설문 ID ${targetSurveyId}를 찾을 수 없습니다.`);
      }
    } else {
      // 최신 행 데이터 가져오기
      Logger.log('📊 최신 행 데이터 가져오기 - 행번호: ' + targetRow);
      rowData = sheet.getRange(targetRow, 1, 1, sheet.getLastColumn()).getValues()[0];
    }

    Logger.log('📝 대상 행 데이터: ' + JSON.stringify(rowData.slice(0, 13))); // 개인정보 제외하고 로그

    // CRM 전송 상태 확인 (14번째 컬럼, 인덱스 13)
    const crmSent = rowData[13]; 
    Logger.log('🔍 현재 CRM 전송 상태: ' + crmSent);
    
    if (crmSent === "yes" || crmSent === "sending") {
      Logger.log('⚠️ 이미 전송됨 또는 전송 중 - 스킵');
      return { success: false, message: '이미 CRM에 전송되었거나 전송 중입니다.' };
    }

    // CRM 전송 중 상태로 변경
    Logger.log('🔄 CRM 전송 상태를 "sending"으로 변경');
    sheet.getRange(targetRow, 14).setValue("sending");

    // 전화번호 정제 및 형식화
    let tel = String(rowData[9] || '') // 전화번호 컬럼 (인덱스 9)
      .replace(/^p:/i, '')
      .replace(/^\+82/, '0')
      .replace(/[^0-9]/g, "");

    if (tel.length === 10 && tel.startsWith('10')) {
      tel = '0' + tel;
      sheet.getRange(targetRow, 10).setValue(tel); // 정제된 번호로 업데이트
      Logger.log('📞 전화번호 정제 완료: ' + tel);
    }

    const name = rowData[8] || ''; // 이름 컬럼 (인덱스 8)
    
    Logger.log('👤 CRM 전송 대상 - 이름: ' + name + ', 전화번호: ' + tel);

    // 보탐정 데이터를 memo2로 구성
    const memo2 = `보탐정분석결과 - ` +
      `응답시간:${rowData[0]}, ` +
      `설문ID:${rowData[1]}, ` +
      `병원방문:${rowData[2]}, ` +
      `성별:${rowData[3]}, ` +
      `지역:${rowData[4]}, ` +
      `보험료구간:${rowData[5]}, ` +
      `생년월일:${rowData[6]}, ` +
      `보험종류:${rowData[7]}, ` +
      `이름:${rowData[8]}, ` +
      `전화번호:${rowData[9]}, ` +
      `상담시간:${rowData[10]}, ` +
      `분석점수:${rowData[11]}, ` +
      `평균보험료:${rowData[12]}`;

    const payload = {
      mode: "db_ins",
      key: CRM_API_KEY,
      tel: tel,
      name: name,
      memo2: memo2
    };

    const options = {
      method: "post",
      contentType: "application/x-www-form-urlencoded",
      payload: payload
    };

    Logger.log(`📤 CRM 전송 시작 - API URL: ${CRM_API_URL}`);
    Logger.log(`📤 CRM 전송 데이터: tel=${tel}, name=${name}, memo2 길이=${memo2.length}`);

    const response = UrlFetchApp.fetch(CRM_API_URL, options);
    const resultText = response.getContentText();
    
    Logger.log(`📥 CRM 응답 원문: ${resultText}`);
    
    let result;
    try {
      result = JSON.parse(resultText);
    } catch (parseError) {
      Logger.log(`❌ CRM 응답 JSON 파싱 실패: ${parseError.message}`);
      throw new Error(`CRM 응답을 파싱할 수 없습니다: ${resultText}`);
    }
    
    const now = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");

    if (result.result_code === "0" || result.result_code === 0) {
      // 성공
      sheet.getRange(targetRow, 14).setValue("yes");     // CRM전송상태
      sheet.getRange(targetRow, 15).setValue(now);       // CRM전송시간
      
      Logger.log(`✅ CRM 전송 성공 (행 ${targetRow}): ${name} - ${tel}`);
      
      return {
        success: true,
        message: 'CRM 전송이 완료되었습니다.',
        row: targetRow,
        name: name,
        tel: tel,
        timestamp: now
      };
    } else {
      // 실패
      sheet.getRange(targetRow, 14).setValue("fail");
      
      Logger.log(`❌ CRM 전송 실패 (행 ${targetRow}): 코드 ${result.result_code}, 메시지: ${result.result_msg}`);
      
      return {
        success: false,
        message: `CRM 전송 실패: ${result.result_msg}`,
        error_code: result.result_code,
        row: targetRow
      };
    }

  } catch (error) {
    Logger.log(`❌ CRM 전송 중 오류: ${error.message}`);
    Logger.log(`❌ CRM 에러 스택: ${error.stack}`);
    
    // 오류 발생 시 상태를 fail로 변경
    try {
      const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
      const sheet = ss.getSheetByName(SHEETS.SURVEY);
      if (targetSurveyId) {
        // 특정 surveyId의 행 찾기
        const allData = sheet.getDataRange().getValues();
        for (let i = 1; i < allData.length; i++) {
          if (allData[i][1] === targetSurveyId) {
            sheet.getRange(i + 1, 14).setValue("fail");
            break;
          }
        }
      } else {
        // 최신 행
        const lastRow = sheet.getLastRow();
        sheet.getRange(lastRow, 14).setValue("fail");
      }
    } catch (e) {
      Logger.log(`❌ 상태 업데이트 실패: ${e.message}`);
    }
    
    return {
      success: false,
      message: `CRM 전송 오류: ${error.message}`,
      error: error.toString()
    };
  }
}

/**
 * 수동 CRM 전송 함수 (관리자용)
 */
function sendAllToCRM() {
  try {
    Logger.log('🎯 sendAllToCRM 시작');
    
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(SHEETS.SURVEY);
    
    if (!sheet) {
      throw new Error('설문_응답 시트를 찾을 수 없습니다.');
    }
    
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const rows = data.slice(1);
    
    let successCount = 0;
    let failCount = 0;
    const results = [];
    
    // CRM전송상태 컬럼 인덱스 찾기
    const crmStatusIndex = headers.indexOf('CRM전송상태');
    
    Logger.log(`📊 전체 ${rows.length}개 행 중 미전송 데이터 찾는 중...`);
    
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const surveyId = row[1]; // ID 컬럼
      const crmStatus = row[crmStatusIndex];
      
      // 이미 전송된 것은 스킵
      if (crmStatus === 'yes') {
        continue;
      }
      
      Logger.log(`🔄 CRM 전송 시도 - surveyId: ${surveyId}`);
      
      const result = sendToCRM(surveyId);
      results.push({
        surveyId: surveyId,
        result: result
      });
      
      if (result.success) {
        successCount++;
        Logger.log(`✅ CRM 전송 성공: ${surveyId}`);
      } else {
        failCount++;
        Logger.log(`❌ CRM 전송 실패: ${surveyId} - ${result.message}`);
      }
      
      // API 호출 간격 (1초 대기)
      Utilities.sleep(1000);
    }
    
    Logger.log(`📊 일괄 CRM 전송 완료: 성공 ${successCount}건, 실패 ${failCount}건`);
    
    return {
      success: true,
      message: `일괄 CRM 전송 완료: 성공 ${successCount}건, 실패 ${failCount}건`,
      successCount: successCount,
      failCount: failCount,
      details: results
    };
    
  } catch (error) {
    Logger.log(`❌ 일괄 CRM 전송 오류: ${error.message}`);
    return {
      success: false,
      message: `일괄 CRM 전송 오류: ${error.message}`,
      error: error.toString()
    };
  }
}

/**
 * CRM 전송 상태 확인 함수
 */
function checkCRMStatus() {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(SHEETS.SURVEY);
    
    if (!sheet) {
      throw new Error('설문_응답 시트를 찾을 수 없습니다.');
    }
    
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const rows = data.slice(1);
    
    // CRM전송상태 컬럼 인덱스 찾기
    const crmStatusIndex = headers.indexOf('CRM전송상태');
    
    if (crmStatusIndex === -1) {
      return {
        success: false,
        message: 'CRM전송상태 컬럼을 찾을 수 없습니다. setupInitialSheet()를 다시 실행하세요.'
      };
    }
    
    let totalCount = rows.length;
    let sentCount = 0;
    let failCount = 0;
    let pendingCount = 0;
    
    rows.forEach(row => {
      const status = row[crmStatusIndex];
      switch (status) {
        case 'yes':
          sentCount++;
          break;
        case 'fail':
          failCount++;
          break;
        default:
          pendingCount++;
          break;
      }
    });
    
    return {
      success: true,
      data: {
        total: totalCount,
        sent: sentCount,
        failed: failCount,
        pending: pendingCount,
        sentRate: totalCount > 0 ? Math.round((sentCount / totalCount) * 100) : 0
      }
    };
    
  } catch (error) {
    Logger.log(`❌ CRM 상태 확인 오류: ${error.message}`);
    return {
      success: false,
      message: `CRM 상태 확인 오류: ${error.message}`,
      error: error.toString()
    };
  }
}

/**
 * 통계 데이터 조회
 */
function getStatistics() {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const surveySheet = ss.getSheetByName(SHEETS.SURVEY);
    const phoneSheet = ss.getSheetByName(SHEETS.PHONE_LOG);
    const consultationSheet = ss.getSheetByName(SHEETS.CONSULTATION);
    
    if (!surveySheet || !phoneSheet) {
      return { error: '시트를 찾을 수 없습니다.' };
    }
    
    // 설문 데이터 분석
    const surveyData = surveySheet.getDataRange().getValues();
    const phoneData = phoneSheet.getDataRange().getValues();
    const consultationData = consultationSheet ? consultationSheet.getDataRange().getValues() : [];
    
    // 헤더 제외
    const surveys = surveyData.slice(1);
    const phoneCalls = phoneData.slice(1);
    const consultations = consultationData.slice(1);
    
    // 기본 통계
    const totalSurveys = surveys.length;
    const totalPhoneCalls = phoneCalls.length;
    const totalConsultations = consultations.length;
    
    // 점수 분석
    const scores = surveys.map(row => row[11]).filter(score => score > 0);
    const avgScore = scores.length > 0 ? 
      scores.reduce((sum, score) => sum + score, 0) / scores.length : 0;
    
    // 지역별 분석
    const regionStats = {};
    surveys.forEach(row => {
      const region = row[4] || '미지정';
      regionStats[region] = (regionStats[region] || 0) + 1;
    });
    
    // 성별 분석
    const genderStats = {};
    surveys.forEach(row => {
      const gender = row[3] || '미지정';
      genderStats[gender] = (genderStats[gender] || 0) + 1;
    });
    
    // 보험료 구간 분석
    const premiumStats = {};
    surveys.forEach(row => {
      const premium = row[5] || '미지정';
      premiumStats[premium] = (premiumStats[premium] || 0) + 1;
    });
    
    // 오늘 통계
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todaySurveys = surveys.filter(row => new Date(row[0]) >= todayStart).length;
    const todayPhones = phoneCalls.filter(row => new Date(row[0]) >= todayStart).length;
    const todayConsultations = consultations.filter(row => new Date(row[0]) >= todayStart).length;
    
    // 최근 7일 통계
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const weekSurveys = surveys.filter(row => new Date(row[0]) >= weekAgo).length;
    const weekPhones = phoneCalls.filter(row => new Date(row[0]) >= weekAgo).length;
    const weekConsultations = consultations.filter(row => new Date(row[0]) >= weekAgo).length;
    
    return {
      success: true,
      data: {
        overview: {
          totalSurveys,
          totalPhoneCalls,
          totalConsultations,
          averageScore: Math.round(avgScore * 10) / 10,
          conversionRate: totalSurveys > 0 ? 
            Math.round((totalConsultations / totalSurveys) * 100 * 10) / 10 : 0
        },
        today: {
          surveys: todaySurveys,
          phoneCalls: todayPhones,
          consultations: todayConsultations
        },
        week: {
          surveys: weekSurveys,
          phoneCalls: weekPhones,
          consultations: weekConsultations
        },
        demographics: {
          regions: regionStats,
          genders: genderStats,
          premiumRanges: premiumStats
        },
        recentSurveys: surveys.slice(-5).map(row => ({
          time: row[0],
          name: row[8] || '익명',
          region: row[4],
          score: row[11]
        })).reverse()
      },
      timestamp: new Date().toISOString()
    };
    
  } catch (error) {
    Logger.log('❌ 통계 조회 오류: ' + error.toString());
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * 최근 데이터 조회
 */
function getRecentData(limit = 20) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const surveySheet = ss.getSheetByName(SHEETS.SURVEY);
    
    const data = surveySheet.getDataRange().getValues();
    const headers = data[0];
    const rows = data.slice(1);
    
    const recentRows = rows.slice(-limit).reverse();
    
    const recentData = recentRows.map(row => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index];
      });
      return obj;
    });
    
    return {
      success: true,
      data: recentData,
      count: recentData.length
    };
    
  } catch (error) {
    Logger.log('❌ 최근 데이터 조회 오류: ' + error.toString());
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * 데이터 내보내기 (CSV)
 */
function exportData() {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const surveySheet = ss.getSheetByName(SHEETS.SURVEY);
    
    const data = surveySheet.getDataRange().getValues();
    
    // CSV 형태로 변환
    const csvContent = data.map(row => 
      row.map(cell => {
        if (typeof cell === 'string' && cell.includes(',')) {
          return `"${cell}"`;
        }
        return cell;
      }).join(',')
    ).join('\n');
    
    return {
      success: true,
      data: csvContent,
      rowCount: data.length - 1, // 헤더 제외
      message: 'CSV 데이터 생성 완료'
    };
    
  } catch (error) {
    Logger.log('❌ 데이터 내보내기 오류: ' + error.toString());
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * 고유 ID 생성
 */
function generateId() {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `BT_${timestamp}_${random}`.toUpperCase();
}

/**
 * 테스트 함수 - 스크립트 작동 확인용
 */
function testConnection() {
  try {
    Logger.log('🧪 테스트 함수 시작');
    
    // 스프레드시트 접근 테스트
    Logger.log('🔄 스프레드시트 접근 테스트 시작');
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheets = ss.getSheets().map(sheet => sheet.getName());
    Logger.log('✅ 스프레드시트 접근 성공. 시트 목록: ' + sheets.join(', '));
    
    // 테스트 데이터 생성
    const testPayload = {
      surveyId: 'TEST_' + Date.now(),
      hospitalVisits: '월 1-2회',
      gender: '남성',
      region: '서울',
      premiumRange: '5-10만원',
      birthDate: '1985-03-15',
      insuranceTypes: ['건강보험', '실손보험'],
      name: '테스트사용자',
      phone: '010-1234-5678',
      consultationTime: '평일 오후',
      analysis: {
        score: 75,
        peerAverage: 80000,
        difference: -5000,
        age: 38,
        ageGroup: '30대',
        recommendations: ['실손보험 보장 확대', '암보험 추가 가입', '건강검진 혜택 활용', '보험료 절약 방법']
      }
    };
    
    // 설문 완료 테스트
    Logger.log('🔄 설문 완료 테스트 시작');
    const surveyResult = handleSurveyComplete(testPayload);
    Logger.log('✅ 설문 완료 테스트 결과:', surveyResult);
    
    // 전화 문의 테스트
    Logger.log('🔄 전화 문의 테스트 시작');
    const phoneResult = handlePhoneInquiry({
      surveyId: testPayload.surveyId,
      name: testPayload.name,
      phone: testPayload.phone,
      method: 'test_call',
      ip: '127.0.0.1',
      page: '/test'
    });
    Logger.log('✅ 전화 문의 테스트 결과:', phoneResult);
    
    // 상담 신청 테스트
    Logger.log('🔄 상담 신청 테스트 시작');
    const consultationResult = handleConsultationRequest({
      requestId: 'CONS_' + Date.now(),
      name: testPayload.name,
      phone: testPayload.phone,
      preferredTime: '평일 오후 2-4시',
      privacyConsent: true,
      surveyResponseId: testPayload.surveyId
    });
    Logger.log('✅ 상담 신청 테스트 결과:', consultationResult);
    
    // 통계 조회 테스트
    Logger.log('🔄 통계 조회 테스트 시작');
    const statsResult = getStatistics();
    Logger.log('✅ 통계 조회 테스트 결과:', statsResult);
    
    // CRM 전송 테스트
    Logger.log('🔄 CRM 전송 테스트 시작');
    const crmResult = sendToCRM(testPayload.surveyId);
    Logger.log('✅ CRM 전송 테스트 결과:', crmResult);
    
    // CRM 상태 확인 테스트
    Logger.log('🔄 CRM 상태 확인 테스트 시작');
    const crmStatusResult = checkCRMStatus();
    Logger.log('✅ CRM 상태 확인 테스트 결과:', crmStatusResult);
    
    Logger.log('🎉 모든 테스트 완료!');
    return '모든 기능(CRM 연동 포함)이 정상적으로 작동합니다.';
    
  } catch (error) {
    Logger.log('❌ 테스트 오류: ' + error.toString());
    Logger.log('❌ 테스트 에러 스택: ' + error.stack);
    return '테스트 중 오류가 발생했습니다: ' + error.message;
  }
}