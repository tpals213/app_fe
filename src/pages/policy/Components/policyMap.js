// src/pages/Ads/components/policyMap.js
import TermsPolicyFull from "../../AdsLogin/components/detailComponents/TermsofServiceFull";
import PrivacyPolicyFull from "../../AdsLogin/components/detailComponents/PrivacyPolicyFull";
import PermissionFull from "./PermissionFull"
// 접근권한 정책도 버전 관리할 거면 여기에 import

export const POLICY_COMPONENTS = {
  // DB의 component_key와 매칭
  terms_20251112: TermsPolicyFull,
  privacy_20251112: PrivacyPolicyFull,
  permission_20251112: PermissionFull,
  // access_20250922: AccessPermissionFull,  // 나중에 추가 가능
};
