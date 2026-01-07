import xml.etree.ElementTree as ET
from datetime import datetime
import xml.dom.minidom

class E2BComplianceService:
    @staticmethod
    def generate_r3_xml(report):
        """
        Generates an E2B R3 compliant XML for a single report.
        This is a simplified implementation of the ICH ICSR standard.
        """
        
        # Namespaces
        ns_v3 = "urn:hl7-org:v3"
        ns_xsi = "http://www.w3.org/2001/XMLSchema-instance"
        
        ET.register_namespace('', ns_v3)
        ET.register_namespace('xsi', ns_xsi)
        
        # Create root with explicit xsi namespace map if needed (ElementTree handles this via register mostly, but explicit attrib helps some parsers)
        root = ET.Element(f"{{{ns_v3}}}MCCI_IN200100UV01", {
            f"{{{ns_xsi}}}schemaLocation": "urn:hl7-org:v3 MCCI_IN200100UV01.xsd"
        })
        
        # Message Header
        header = ET.SubElement(root, "id", extension=str(report.id), root="2.16.840.1.113883.3.989.2.1.3.22.1.1.1")
        creation_time = ET.SubElement(root, "creationTime", value=datetime.now().strftime("%Y%m%d%H%M%S"))
        
        # Report Body (PORR_IN049016UV)
        control_act = ET.SubElement(root, "controlActProcess", classCode="CACT", moodCode="EVN")
        subject = ET.SubElement(control_act, "subject", typeCode="SUBJ")
        
        investigation = ET.SubElement(subject, "investigationEvent", classCode="INVSG", moodCode="EVN")
        
        # Patient (Anonymized)
        subject_data = ET.SubElement(investigation, "subjectOf1", typeCode="SUBJ")
        primary_role = ET.SubElement(subject_data, "primaryRole", classCode="INVSBJ")
        player = ET.SubElement(primary_role, "player1", classCode="PSN", determinerCode="INSTANCE")
        ET.SubElement(player, "name").text = f"PAT-{str(report.patient_id)[-4:]}" # Masked ID
        
        # Reaction
        subject_of2 = ET.SubElement(investigation, "subjectOf2", typeCode="SUBJ")
        observation = ET.SubElement(subject_of2, "observationEvent", classCode="OBS", moodCode="EVN")
        ET.SubElement(observation, "code", code="REACTION", codeSystem="2.16.840.1.113883.3.989.2.1.1.19")
        ET.SubElement(observation, "value", {"xsi:type": "ST"}).text = report.reported_symptoms
        
        # Drug
        subject_of3 = ET.SubElement(investigation, "subjectOf2", typeCode="SUBJ")
        substance_admin = ET.SubElement(subject_of3, "substanceAdministration", classCode="SBADM", moodCode="EVN")
        consumable = ET.SubElement(substance_admin, "consumable", typeCode="CSM")
        inst_event = ET.SubElement(consumable, "instanceOfKind", classCode="INST", determinerCode="KIND")
        kind = ET.SubElement(inst_event, "kindOfProduct", classCode="MMAT", determinerCode="KIND")
        ET.SubElement(kind, "name").text = report.drug_name
        
        if report.dose_amount:
            ET.SubElement(substance_admin, "doseQuantity", value=report.dose_amount)

        # Risk & Severity (Extensions)
        ET.SubElement(investigation, "riskLevel").text = report.risk_level
        ET.SubElement(investigation, "severityIndex").text = str(report.severity_index)

        # Pretty Print for Demo/Human Readability
        rough_string = ET.tostring(root, 'utf-8')
        reparsed = xml.dom.minidom.parseString(rough_string)
        return reparsed.toprettyxml(indent="  ", encoding="UTF-8")
