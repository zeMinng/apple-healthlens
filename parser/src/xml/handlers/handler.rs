use quick_xml::events::Event;

pub trait XmlHandler {
  fn on_start(&mut self, e: &Event);
  fn on_end(&mut self, e: &Event);
}
